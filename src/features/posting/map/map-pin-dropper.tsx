import { useEffect, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import {
  ClosedPrimary,
  PanelBody,
  PanelFooter,
  PanelHeader,
} from "@/components/ui/dialog-parts-facade";
import type * as Leaflet from "leaflet";

import { LIST_CHOICE_ON, LIST_ROW, LIST_ROW_WRAP } from "@/components/shell/menu-row";
import { LoadFailedHere } from "@/components/shell/on-demand-notice";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/i18n";
import type { MessageKey } from "@/i18n";
import { logOnDemandFailure } from "@/lib/on-demand-failure";
import { cn } from "@/lib/utils";

import { Field } from "../field";
import type { PinAnswer } from "../posting-service";
import { draftRefusalText, fill } from "../refusal-text";
import { readOutline, reverseStreet, searchPlaces, type GeoPlace, type GeoReason } from "./geocode";
import {
  addTileLayers,
  loadLeaflet,
  loadTilePlan,
  OSM_PLAN,
  creditOf,
  pinIcon,
  reportFallback,
  watchTiles,
  type TileKind,
  type TilePlan,
  tokenColor,
} from "./leaflet";
import { DETAILS_MAX } from "./location-details";
import { insideOutline } from "./outline";
import { NEW_PIN_PRECISION, type PinPrecision } from "./pin";

/**
 * W6b-2 C3/C4 — THE PIN DROPPER, APEX-STYLE, IN A SHEET.
 *
 * OPENING: the map centres on the ticked place — its outline (from our own
 * `/api/geo/outline`, never Nominatim from the browser) fitted at maxZoom 14
 * for a city and 16 for a sub-city, else a circle around its centre; a saved
 * pin opens centred on the pin at 16.
 *
 * THE PIN: a tap drops it and it is draggable; search and "My location" move
 * it; the street line comes from our reverse geocoder and prefills the
 * location details when they are empty. A soft, non-blocking notice says so
 * when the pin falls outside the ticked place's outline.
 *
 * THE FRAME (turn S6-4): the one dialog, the whole screen below md and a tall
 * panel from md, its verbs in the footer that stays on screen (C5's finding: at
 * 360 px the save button sat below the fold, under the wizard's own action bar).
 * Cancel, Escape and the close button restore the saved pin and close; the focus
 * trap, the page's scroll lock and the shell's notices are the primitive's. The
 * map is drawn inside the panel, so Leaflet keeps its own keys, taps and wheel.
 * The door stays the authority:
 * `onSave` resolves `ok` only after `set_listing_pin` said so (F4); a refusal comes back with the
 * door's code and the sheet words it in the posting family's words (INC-1341).
 *
 * THE TILES: our route's provider; repeated errors switch this session to
 * OpenStreetMap with a small "backup map" note (C2).
 */

const SEARCH_DEBOUNCE_MS = 400;

const GEO_REASON_KEYS: Record<Exclude<GeoReason, null>, MessageKey> = {
  rateLimited: "post.pin.geocodeRateLimited",
  unavailable: "post.pin.geocodeUnavailable",
  signedOut: "post.pin.geocodeSignedOut",
};

export interface PinValue {
  lat: number;
  lng: number;
  precision: PinPrecision;
  street: string | null;
  zoom?: number | null;
}

/** The ticked place the map opens on. */
export interface PinPlace {
  lat: number | null;
  lng: number | null;
  level: "city" | "sub_city" | null;
  /** "Bole, Addis Ababa, Ethiopia" — the outline route's query; null = no outline. */
  query: string | null;
}

interface PinSheetProps {
  saved: PinValue | null;
  place: PinPlace;
  /** The location details (B3) — one value, also shown in the step's own box. */
  note: string;
  onNote: (note: string) => void;
  onSave: (value: {
    lat: number;
    lng: number;
    precision: PinPrecision;
    zoom: number;
  }) => Promise<PinAnswer>;
  onClose: () => void;
}

export function MapPinDropper(props: PinSheetProps) {
  const { onClose } = props;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        bands
        phone="full"
        fit="fill"
        data-testid="post-pin-sheet"
        closeTestId="post-pin-close"
      >
        {/* The sheet's state lives inside the panel: the map's box exists once it is drawn. */}
        <PinSheet {...props} />
      </DialogContent>
    </Dialog>
  );
}

function PinSheet({ saved, place, note, onNote, onSave, onClose }: PinSheetProps) {
  const { t, language } = useI18n();

  const boxRef = useRef<HTMLDivElement | null>(null);
  const precisionRef = useRef<HTMLFieldSetElement | null>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);
  const markerRef = useRef<Leaflet.Marker | null>(null);
  const layersRef = useRef<Leaflet.TileLayer[]>([]);
  const leafletRef = useRef<Awaited<ReturnType<typeof loadLeaflet>> | null>(null);
  const planRef = useRef<TilePlan>(OSM_PLAN);
  const outlineRef = useRef<unknown>(null);
  const noteRef = useRef(note);
  noteRef.current = note;

  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(
    saved === null ? null : { lat: saved.lat, lng: saved.lng },
  );
  // INC-958 — a saved pin keeps its own precision; only a NEW pin starts at NEW_PIN_PRECISION.
  const [precision, setPrecision] = useState<PinPrecision>(saved?.precision ?? NEW_PIN_PRECISION);
  const [precisionChosen, setPrecisionChosen] = useState(saved !== null);
  const [markPrecision, setMarkPrecision] = useState(false);
  const [tile, setTile] = useState<TileKind>("street");
  const [backup, setBackup] = useState(false);
  const [credit, setCredit] = useState("");
  const [outside, setOutside] = useState(false);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeoPlace[]>([]);
  const [searching, setSearching] = useState(false);
  const [notice, setNotice] = useState<MessageKey | null>(null);
  const [mapFailed, setMapFailed] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  // INC-1341 — the door's refusal (`code[:detail]`) of the last save, drawn in the posting family's words.
  const [refusal, setRefusal] = useState<string | null>(null);

  function judgeOutside(lat: number, lng: number) {
    const outline = outlineRef.current;
    if (outline !== null) {
      setOutside(!insideOutline(outline, lat, lng));
      return;
    }
    const L = leafletRef.current;
    if (L !== null && place.lat !== null && place.lng !== null) {
      const metres = L.latLng(lat, lng).distanceTo(L.latLng(place.lat, place.lng));
      setOutside(metres > circleRadius(place.level));
    }
  }

  /** INC-436 — the "Use my location" button's own state. */
  const [located, setLocated] = useState<"plain" | "locating" | "pressed">("plain");

  // The single writer of the marker: tap, drag, search and "My location" (I3).
  function put(lat: number, lng: number, ask: boolean) {
    // INC-436 — any other writer (drag, tap, search) returns the button to plain.
    setLocated("plain");
    setPosition({ lat, lng });
    setState("idle");
    judgeOutside(lat, lng);
    const L = leafletRef.current;
    const map = mapRef.current;
    if (L !== null && map !== null) {
      if (markerRef.current === null) {
        const marker = L.marker([lat, lng], { icon: pinIcon(L), draggable: true }).addTo(map);
        marker.on("dragend", () => {
          const next = marker.getLatLng();
          put(next.lat, next.lng, true);
        });
        markerRef.current = marker;
      } else {
        markerRef.current.setLatLng([lat, lng]);
      }
    }
    if (ask) {
      void reverseStreet(lat, lng).then((answer) => {
        if (answer.street !== null && noteRef.current.trim() === "") onNote(answer.street);
      });
    }
  }

  function drawTiles(kind: TileKind) {
    const L = leafletRef.current;
    const map = mapRef.current;
    if (L === null || map === null) return;
    for (const layer of layersRef.current) layer.remove();
    layersRef.current = addTileLayers(L, map, planRef.current, kind);
    setCredit(creditOf(planRef.current, kind));
    if (planRef.current.provider === "osm") return;
    watchTiles(layersRef.current, (reason) => {
      reportFallback(reason);
      planRef.current = OSM_PLAN;
      setBackup(true);
      drawTiles(kind);
    });
  }

  useEffect(() => {
    const box = boxRef.current;
    if (box === null) return;
    let cancelled = false;

    void Promise.all([loadLeaflet(), loadTilePlan()])
      .then(([L, answer]) => {
        if (cancelled || mapRef.current !== null) return;
        leafletRef.current = L;
        planRef.current = answer.plan;
        if (answer.reason !== null) setBackup(true);
        const fallbackCentre: [number, number] = [place.lat ?? 9.03, place.lng ?? 38.74];
        const map = L.map(box, {
          // INC-354 — the credit is drawn below the map, never under a control bar.
          attributionControl: false,
          center: saved === null ? fallbackCentre : [saved.lat, saved.lng],
          zoom: saved === null ? (place.level === "sub_city" ? 16 : 14) : (saved.zoom ?? 16),
        });
        mapRef.current = map;
        drawTiles("street");
        map.on("click", (event: Leaflet.LeafletMouseEvent) => {
          put(event.latlng.lat, event.latlng.lng, true);
        });
        // INC-281 — the box reports ready only once a tap can land.
        // Part L — the zoom the seller is looking at, readable for PW-96.
        box.setAttribute("data-zoom", String(map.getZoom()));
        map.on("zoomend", () => box.setAttribute("data-zoom", String(map.getZoom())));
        // INC-659 — where the map is looking, readable: the ticked place's centre when no
        // pin is saved, so a test can see the map follow a changed place.
        const tellCentre = () => {
          const centre = map.getCenter();
          box.setAttribute("data-center-lat", centre.lat.toFixed(5));
          box.setAttribute("data-center-lng", centre.lng.toFixed(5));
        };
        tellCentre();
        map.on("moveend", tellCentre);
        box.setAttribute("data-ready", "1");
        if (saved !== null) put(saved.lat, saved.lng, false);

        // C3 — the ticked place's outline, else a circle round its centre.
        const drawCircle = () => {
          if (place.lat === null || place.lng === null) return;
          L.circle([place.lat, place.lng], {
            radius: circleRadius(place.level),
            weight: 1,
            color: tokenColor("primary"),
            fillOpacity: 0.06,
            interactive: false,
          }).addTo(map);
        };
        if (place.query === null) {
          drawCircle();
          return;
        }
        void readOutline(place.query).then((outline) => {
          if (cancelled || mapRef.current === null) return;
          if (outline === null) {
            drawCircle();
            return;
          }
          outlineRef.current = outline;
          const shape = L.geoJSON(outline as never, {
            style: {
              weight: 1.5,
              color: tokenColor("primary"),
              fillOpacity: 0.06,
            },
            interactive: false,
          }).addTo(map);
          box.setAttribute("data-outline", "1");
          if (saved === null) {
            map.fitBounds(shape.getBounds(), { maxZoom: place.level === "sub_city" ? 16 : 14 });
          }
        });
      })
      .catch((error: unknown) => {
        // INC-911 — the map's code did not download (or the map could not be drawn): its place
        // says so and offers a refresh, the one cure — the browser keeps a failed download for
        // the page's life (INC-918). It said "the place search is unavailable, tap the map",
        // with no map to tap.
        logOnDemandFailure("the pin map", error);
        if (!cancelled) setMapFailed(true);
      });

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      markerRef.current = null;
      layersRef.current = [];
    };
    // The map is created once for the life of the sheet (I3).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    drawTiles(tile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tile]);

  /* ------------------------------- the search ------------------------------ */

  useEffect(() => {
    const text = query.trim();
    if (text.length < 3) {
      setResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    const timer = setTimeout(() => {
      void searchPlaces(text).then((answer) => {
        setSearching(false);
        setResults(answer.results);
        setNotice(answer.reason === null ? null : GEO_REASON_KEYS[answer.reason]);
      });
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  function locate() {
    if (typeof navigator === "undefined" || navigator.geolocation === undefined) {
      setNotice("post.pin.locateUnavailable");
      return;
    }
    setNotice("post.pin.locating");
    setLocated("locating");
    navigator.geolocation.getCurrentPosition(
      (found) => {
        setNotice(null);
        put(found.coords.latitude, found.coords.longitude, true);
        mapRef.current?.setView([found.coords.latitude, found.coords.longitude], 16);
        setLocated("pressed");
      },
      () => {
        setLocated("plain");
        setNotice("post.pin.locateRefused");
      },
      { timeout: 10000 },
    );
  }

  async function save() {
    if (position === null || (saved === null && !precisionChosen) || state === "busy") return;
    setState("busy");
    const zoom = Math.min(20, Math.max(3, Math.round(mapRef.current?.getZoom() ?? 16)));
    const answer = await onSave({ lat: position.lat, lng: position.lng, precision, zoom });
    setRefusal(answer.ok ? null : answer.refusal);
    setState(answer.ok ? "idle" : "failed");
  }

  return (
    <>
      <PanelHeader icon={<MapPin />}>
        <DialogTitle>{t("post.pin.title")}</DialogTitle>
        <DialogDescription>{t("post.pin.why")}</DialogDescription>
      </PanelHeader>
      <PanelBody testId="post-pin">
        <div className="space-y-1">
          <Label htmlFor="post-pin-search">{t("post.pin.searchLabel")}</Label>
          {/* DEC-338 — a finder for the map, not an answer: the pin is the answer. */}
          <Input
            id="post-pin-search"
            role="searchbox"
            className="min-h-11"
            value={query}
            placeholder={t("post.pin.searchPlaceholder")}
            onChange={(event) => setQuery(event.target.value)}
            data-testid="post-pin-search"
          />
          {searching && (
            <p className="text-xs text-muted-foreground" data-testid="post-pin-searching">
              {t("post.pin.searching")}
            </p>
          )}
          {results.length > 0 && (
            <ul className="grid gap-0.5">
              {results.map((result) => (
                <li key={`${result.label}:${result.lat}:${result.lng}`}>
                  <Button
                    variant="ghost"
                    size="default"
                    type="button"
                    className={cn(
                      "justify-normal rounded-none font-[number:inherit] h-auto hover:bg-transparent hover:text-popover-foreground",
                      cn(LIST_ROW, LIST_ROW_WRAP, "cursor-pointer"),
                    )}
                    data-testid="post-pin-result"
                    onClick={() => {
                      setResults([]);
                      setQuery(result.label);
                      onNote(result.label);
                      put(result.lat, result.lng, false);
                      mapRef.current?.setView([result.lat, result.lng], 16);
                    }}
                  >
                    <span>{result.label}</span>
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {!searching && results.length === 0 && query.trim().length >= 3 && notice === null && (
            <p className="text-xs text-muted-foreground" data-testid="post-pin-noresults">
              {t("post.pin.noResults")}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {/* INC-436 — locating: disabled with the locating words; taken: pressed, filled green. */}
          <Button
            type="button"
            variant={located === "pressed" ? "default" : "outline"}
            className="min-h-11"
            onClick={locate}
            disabled={located === "locating"}
            aria-pressed={located === "pressed"}
            data-state={located}
            data-testid="post-pin-locate"
          >
            {t(located === "locating" ? "post.pin.locating" : "post.pin.locate")}
          </Button>
          <Button
            type="button"
            variant={tile === "street" ? "default" : "outline"}
            className="min-h-11"
            onClick={() => setTile("street")}
            data-testid="post-pin-layer-street"
          >
            {t("post.pin.layerStreet")}
          </Button>
          <Button
            type="button"
            variant={tile === "satellite" ? "default" : "outline"}
            className="min-h-11"
            onClick={() => setTile("satellite")}
            data-testid="post-pin-layer-satellite"
          >
            {t("post.pin.layerSatellite")}
          </Button>
        </div>

        <div
          ref={boxRef}
          className="isolate h-72 w-full overflow-hidden rounded-md border border-border sm:h-80"
          data-testid="post-pin-map"
          data-ready="0"
          data-outline="0"
          data-provider={backup ? "osm" : planRef.current.provider}
        />
        {mapFailed && (
          <LoadFailedHere
            testid="post-pin-load-failed"
            refreshTestid="post-pin-load-refresh"
            className="items-start text-start"
          />
        )}
        <p
          className="text-end text-xs text-muted-foreground"
          data-testid="post-pin-credit"
          data-provider={backup ? "osm" : planRef.current.provider}
        >
          {credit}
        </p>
        <p className="text-xs text-muted-foreground">{t("post.pin.tapHint")}</p>
        {backup && (
          <p className="text-xs text-muted-foreground" data-testid="post-pin-fallback">
            {t("post.pin.backupMap")}
          </p>
        )}
        {outside && position !== null && (
          <p className="text-xs text-muted-foreground" data-testid="post-pin-outside">
            {t("post.pin.outsidePlace")}
          </p>
        )}
        {notice !== null && (
          <p className="text-xs text-muted-foreground" data-testid="post-pin-notice">
            {t(notice)}
          </p>
        )}

        <p
          className="text-sm text-foreground"
          data-testid="post-pin-sheet-position"
          data-lat={position === null ? "" : position.lat.toFixed(5)}
          data-lng={position === null ? "" : position.lng.toFixed(5)}
        >
          {position === null
            ? t("post.pin.none")
            : fill(t("post.pin.at"), {
                lat: position.lat.toFixed(5),
                lng: position.lng.toFixed(5),
              })}
        </p>

        <Field
          id="post-pin-street"
          label={t("post.where.detailsLabel")}
          required={false}
          refusal={null}
          hint={<p className="text-xs text-muted-foreground">{t("post.where.detailsHelp")}</p>}
        >
          {(field) => (
            <Input
              {...field}
              className="min-h-11"
              value={note}
              maxLength={DETAILS_MAX}
              onChange={(event) => {
                onNote(event.target.value);
                setState("idle");
              }}
              data-testid="post-pin-street"
            />
          )}
        </Field>

        <fieldset ref={precisionRef} className="space-y-1">
          <legend
            className="text-sm font-medium text-foreground"
            data-testid="post-pin-precision-label"
          >
            {t("post.pin.showAsLabel")}
          </legend>
          {(
            [
              ["exact", "post.pin.showAsExact"],
              ["approx", "post.pin.showAsApprox"],
            ] as const
          ).map(([value, key]) => (
            // Bundle 1 part C — each choice is a choice Field (the form kit), drawn as a list row.
            <div
              key={value}
              className={cn(LIST_ROW, LIST_ROW_WRAP, LIST_CHOICE_ON, "cursor-pointer gap-3")}
            >
              <Field
                id={`post-pin-precision-${value}`}
                field="precision"
                label={<span>{t(key)}</span>}
                required={saved === null}
                marked={markPrecision && !precisionChosen}
                refusal={null}
                layout="choice"
              >
                {(field) => (
                  <input
                    type="radio"
                    {...field}
                    name="post-pin-precision"
                    value={value}
                    checked={precisionChosen && precision === value}
                    onChange={() => {
                      setPrecision(value);
                      setPrecisionChosen(true);
                      setState("idle");
                    }}
                    data-testid={`post-pin-precision-${value}`}
                  />
                )}
              </Field>
            </div>
          ))}
        </fieldset>
        {state === "failed" && (
          <p className="text-sm text-destructive" data-testid="post-pin-error">
            {refusal === null ? t("post.pin.saveFailed") : draftRefusalText(refusal, t, language)}
          </p>
        )}
      </PanelBody>

      {/* C4 — the verbs stay on screen: the footer sits under the scrolling body. */}
      <PanelFooter data-testid="post-pin-actions">
        <Button
          type="button"
          variant="outline"
          size="touch"
          disabled={state === "busy"}
          onClick={onClose}
          data-testid="post-pin-cancel"
        >
          {t("post.pin.cancel")}
        </Button>
        <ClosedPrimary
          closed={saved === null && (position === null || !precisionChosen)}
          busy={state === "busy"}
          missing={position === null ? t("post.pin.placeFirst") : t("post.pin.chooseShow")}
          onClosedPress={() => {
            if (position === null) {
              boxRef.current?.scrollIntoView({ block: "nearest" });
            } else {
              setMarkPrecision(true);
              precisionRef.current?.scrollIntoView({ block: "nearest" });
              precisionRef.current
                ?.querySelector<HTMLInputElement>("input")
                ?.focus({ preventScroll: true });
            }
          }}
          onClick={() => void save()}
          data-testid="post-pin-save"
        >
          {state === "busy" ? t("post.pin.saving") : t("post.pin.saveLocation")}
        </ClosedPrimary>
      </PanelFooter>
    </>
  );
}

/** The circle drawn when a place has no outline, in metres. */
function circleRadius(level: PinPlace["level"]): number {
  return level === "sub_city" ? 1500 : 5000;
}

export default MapPinDropper;
