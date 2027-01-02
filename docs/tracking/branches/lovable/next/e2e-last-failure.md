# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 53246140881 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/53246140881
- Commit: `c735abbaf001dfb4469624f1568b4d040a990fb2`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-d02ec80a43c3… (3 read: 53245824155 not green, 53245207094 not green, 53245032033 not green)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 667 s, largest 791 s (lane 7, +19 %); within the 25 % limit
- Written (UTC): 2027-01-02T04:30:48.263Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `mobile-360` · source `shard 4` · admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 2 of 7: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not — Error: [e2e:ag] AG-1 /admin/safety/log: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)
- FLAKY (passed on retry) · `desktop-1280` · source `shard 14` · admin-translations-data.spec.ts › U4b translations console › TR-34 the Data roster names each row's identity and changes nothing else — Error: expect(received).toEqual(expected) // deep equality

## Flaky bodies (DEC-078)

### admin-guides.spec.ts › Admin › the Guide on every block (P-1c, D313) › AG-1 every admin section draws, part 2 of 7: every table's toolbar holds exactly one Guide whose frame carries the anchor; no Guide points at a frame the page has not

- Source: `shard 4`
- Project: `mobile-360`

```text
Error: [e2e:ag] AG-1 /admin/safety/log: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-factor-read-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - [e2e:ag] AG-1 /admin/safety/log: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382) with timeout 10000ms
  - waiting for getByTestId('admin-factor-read-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"

--- further error 1 ---
Error: [e2e:ag] AG-1 /admin/safety/log: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)

expect(locator).toHaveCount(expected) failed

Locator:  getByTestId('admin-factor-read-failed')
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - [e2e:ag] AG-1 /admin/safety/log: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382) with timeout 10000ms
  - waiting for getByTestId('admin-factor-read-failed')
    14 × locator resolved to 1 element
       - unexpected value "1"


  158 |           factorFailed,
  159 |           `${TAG} AG-1 ${section.path}: the staff gate's read of the session failed, and its notice stands in place of the section (INC-1382)`,
> 160 |         ).toHaveCount(0);
      |           ^
--- client errors of this attempt (DEC-177) ---
[client-error] console.error: Failed to load resource: net::ERR_FAILED
[client-error] request failed: GET /auth/v1/user (net::ERR_FAILED)
```

Context:

```text
        - alert [ref=e481]:
          - generic [ref=e482]: We couldn't check your two-factor authentication. Refresh the page to try again.
          - paragraph [ref=e483]: We couldn't connect. Check your connection and try again.
          - button "Retry" [ref=e484] [cursor=pointer]
      - main [ref=e479]:
```

### admin-translations-data.spec.ts › U4b translations console › TR-34 the Data roster names each row's identity and changes nothing else

- Source: `shard 14`
- Project: `desktop-1280`

```text
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 3
+ Received  + 0

@@ -125,11 +125,10 @@
  make-cars,Make,,single_select,\"{\"\"value\"\": \"\"acura\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Acura\"\"}|{\"\"value\"\": \"\"alfa_romeo\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Alfa Romeo\"\"}|{\"\"value\"\": \"\"aston_martin\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Aston Martin\"\"}|{\"\"value\"\": \"\"audi\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Audi\"\"}|{\"\"value\"\": \"\"baic\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"BAIC\"\"}|{\"\"value\"\": \"\"bajaj\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Bajaj\"\"}|{\"\"value\"\": \"\"bentley\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Bentley\"\"}|{\"\"value\"\": \"\"bmw\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"BMW\"\"}|{\"\"value\"\": \"\"brilliance\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Brilliance\"\"}|{\"\"value\"\": \"\"bugatti\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Bugatti\"\"}|{\"\"value\"\": \"\"buick\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Buick\"\"}|{\"\"value\"\": \"\"byd\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"BYD\"\"}|{\"\"value\"\": \"\"cadillac\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Cadillac\"\"}|{\"\"value\"\": \"\"changan\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Changan\"\"}|{\"\"value\"\": \"\"chery\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Chery\"\"}|{\"\"value\"\": \"\"chevrolet\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Chevrolet\"\"}|{\"\"value\"\": \"\"chrysler\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Chrysler\"\"}|{\"\"value\"\": \"\"citroen\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Citroën\"\"}|{\"\"value\"\": \"\"dacia\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Dacia\"\"}|{\"\"value\"\": \"\"daewoo\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Daewoo\"\"}|{\"\"value\"\": \"\"daihatsu\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Daihatsu\"\"}|{\"\"value\"\": \"\"datsun\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Datsun\"\"}|{\"\"value\"\": \"\"dodge\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Dodge\"\"}|{\"\"value\"\": \"\"dongfeng\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Dongfeng\"\"}|{\"\"value\"\": \"\"faw\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"FAW\"\"}|{\"\"value\"\": \"\"ferrari\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Ferrari\"\"}|{\"\"value\"\": \"\"fiat\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Fiat\"\"}|{\"\"value\"\": \"\"force_motors\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Force Motors\"\"}|{\"\"value\"\": \"\"ford\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Ford\"\"}|{\"\"value\"\": \"\"foton\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Foton\"\"}|{\"\"value\"\": \"\"gac\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"GAC\"\"}|{\"\"value\"\": \"\"geely\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Geely\"\"}|{\"\"value\"\": \"\"genesis\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Genesis\"\"}|{\"\"value\"\": \"\"gmc\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"GMC\"\"}|{\"\"value\"\": \"\"great_wall\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Great Wall\"\"}|{\"\"value\"\": \"\"haval\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Haval\"\"}|{\"\"value\"\": \"\"higer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Higer\"\"}|{\"\"value\"\": \"\"hillman\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hillman\"\"}|{\"\"value\"\": \"\"hino\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hino\"\"}|{\"\"value\"\": \"\"holden\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Holden\"\"}|{\"\"value\"\": \"\"honda\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Honda\"\"}|{\"\"value\"\": \"\"hongqi\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hongqi\"\"}|{\"\"value\"\": \"\"hummer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hummer\"\"}|{\"\"value\"\": \"\"hyundai\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hyundai\"\"}|{\"\"value\"\": \"\"innoson\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Innoson\"\"}|{\"\"value\"\": \"\"infiniti\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Infiniti\"\"}|{\"\"value\"\": \"\"isuzu\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Isuzu\"\"}|{\"\"value\"\": \"\"iveco\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Iveco\"\"}|{\"\"value\"\": \"\"jac\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"JAC\"\"}|{\"\"value\"\": \"\"jaguar\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jaguar\"\"}|{\"\"value\"\": \"\"jeep\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jeep\"\"}|{\"\"value\"\": \"\"jmc\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"JMC\"\"}|{\"\"value\"\": \"\"kia\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Kia\"\"}|{\"\"value\"\": \"\"king_long\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"King Long\"\"}|{\"\"value\"\": \"\"koenigsegg\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Koenigsegg\"\"}|{\"\"value\"\": \"\"lada\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lada\"\"}|{\"\"value\"\": \"\"lamborghini\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lamborghini\"\"}|{\"\"value\"\": \"\"lancia\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lancia\"\"}|{\"\"value\"\": \"\"land_rover\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Land Rover\"\"}|{\"\"value\"\": \"\"lexus\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lexus\"\"}|{\"\"value\"\": \"\"lifan\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lifan\"\"}|{\"\"value\"\": \"\"lincoln\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lincoln\"\"}|{\"\"value\"\": \"\"lotus\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lotus\"\"}|{\"\"value\"\": \"\"mahindra\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mahindra\"\"}|{\"\"value\"\": \"\"man\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"MAN\"\"}|{\"\"value\"\": \"\"maruti_suzuki\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Maruti Suzuki\"\"}|{\"\"value\"\": \"\"maserati\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Maserati\"\"}|{\"\"value\"\": \"\"mazda\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mazda\"\"}|{\"\"value\"\": \"\"mclaren\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"McLaren\"\"}|{\"\"value\"\": \"\"mercedes_benz\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mercedes-Benz\"\"}|{\"\"value\"\": \"\"mercury\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mercury\"\"}|{\"\"value\"\": \"\"mg\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"MG\"\"}|{\"\"value\"\": \"\"mini\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mini\"\"}|{\"\"value\"\": \"\"mitsubishi\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mitsubishi\"\"}|{\"\"value\"\": \"\"morris\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Morris\"\"}|{\"\"value\"\": \"\"nissan\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Nissan\"\"}|{\"\"value\"\": \"\"oldsmobile\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Oldsmobile\"\"}|{\"\"value\"\": \"\"opel\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Opel\"\"}|{\"\"value\"\": \"\"peugeot\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Peugeot\"\"}|{\"\"value\"\": \"\"plymouth\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Plymouth\"\"}|{\"\"value\"\": \"\"pontiac\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Pontiac\"\"}|{\"\"value\"\": \"\"porsche\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Porsche\"\"}|{\"\"value\"\": \"\"proton\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Proton\"\"}|{\"\"value\"\": \"\"ram\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Ram\"\"}|{\"\"value\"\": \"\"renault\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Renault\"\"}|{\"\"value\"\": \"\"rolls_royce\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Rolls-Royce\"\"}|{\"\"value\"\": \"\"rover\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Rover\"\"}|{\"\"value\"\": \"\"saab\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Saab\"\"}|{\"\"value\"\": \"\"samsung\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Samsung\"\"}|{\"\"value\"\": \"\"scion\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Scion\"\"}|{\"\"value\"\": \"\"seat\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Seat\"\"}|{\"\"value\"\": \"\"sinotruk\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sinotruk\"\"}|{\"\"value\"\": \"\"skoda\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Skoda\"\"}|{\"\"value\"\": \"\"smart\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Smart\"\"}|{\"\"value\"\": \"\"ssangyong\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"SsangYong\"\"}|{\"\"value\"\": \"\"subaru\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Subaru\"\"}|{\"\"value\"\": \"\"suzuki\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Suzuki\"\"}|{\"\"value\"\": \"\"tata\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Tata\"\"}|{\"\"value\"\": \"\"tesla\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Tesla\"\"}|{\"\"value\"\": \"\"toyota\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Toyota\"\"}|{\"\"value\"\": \"\"uaz\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"UAZ\"\"}|{\"\"value\"\": \"\"vauxhall\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Vauxhall\"\"}|{\"\"value\"\": \"\"volkswagen\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Volkswagen\"\"}|{\"\"value\"\": \"\"volvo\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Volvo\"\"}|{\"\"value\"\": \"\"wuling\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Wuling\"\"}|{\"\"value\"\": \"\"yutong\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Yutong\"\"}|{\"\"value\"\": \"\"zhongtong\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Zhongtong\"\"}|{\"\"value\"\": \"\"zotye\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Zotye\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,Select your vehicle manufacturer,,,1,,
  make-vehicles,Make,,single_select,\"{\"\"value\"\": \"\"toyota\"\", \"\"label_en\"\": \"\"Toyota\"\"}|{\"\"value\"\": \"\"honda\"\", \"\"label_en\"\": \"\"Honda\"\"}|{\"\"value\"\": \"\"ford\"\", \"\"label_en\"\": \"\"Ford\"\"}|{\"\"value\"\": \"\"chevrolet\"\", \"\"label_en\"\": \"\"Chevrolet\"\"}|{\"\"value\"\": \"\"bmw\"\", \"\"label_en\"\": \"\"BMW\"\"}|{\"\"value\"\": \"\"mercedes\"\", \"\"label_en\"\": \"\"Mercedes-Benz\"\"}|{\"\"value\"\": \"\"audi\"\", \"\"label_en\"\": \"\"Audi\"\"}|{\"\"value\"\": \"\"volkswagen\"\", \"\"label_en\"\": \"\"Volkswagen\"\"}|{\"\"value\"\": \"\"nissan\"\", \"\"label_en\"\": \"\"Nissan\"\"}|{\"\"value\"\": \"\"hyundai\"\", \"\"label_en\"\": \"\"Hyundai\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
  makeup_type,Product Type,,single_select,\"{\"\"value\"\": \"\"foundation\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Foundation\"\"}|{\"\"value\"\": \"\"concealer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Concealer\"\"}|{\"\"value\"\": \"\"powder\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Powder\"\"}|{\"\"value\"\": \"\"blush\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Blush\"\"}|{\"\"value\"\": \"\"bronzer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Bronzer\"\"}|{\"\"value\"\": \"\"highlighter\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Highlighter\"\"}|{\"\"value\"\": \"\"lips\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lipstick/Lip Gloss\"\"}|{\"\"value\"\": \"\"mascara\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mascara\"\"}|{\"\"value\"\": \"\"eyeliner\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Eyeliner\"\"}|{\"\"value\"\": \"\"eyeshadow\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Eyeshadow\"\"}|{\"\"value\"\": \"\"brows\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Brow Products\"\"}|{\"\"value\"\": \"\"tools\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Makeup Tools\"\"}|{\"\"value\"\": \"\"set\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Set/Palette\"\"}\",,,,,,,,,,,,1,,
  material,Material,,text,,,,,,,,,,,,,1,,
  mens_clothing_type,Clothing Type,,single_select,\"{\"\"value\"\": \"\"shirt\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Shirt\"\"}|{\"\"value\"\": \"\"t-shirt\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"T-Shirt\"\"}|{\"\"value\"\": \"\"pants\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Pants\"\"}|{\"\"value\"\": \"\"jeans\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jeans\"\"}|{\"\"value\"\": \"\"jacket\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jacket\"\"}|{\"\"value\"\": \"\"suit\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Suit\"\"}|{\"\"value\"\": \"\"sweater\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sweater\"\"}|{\"\"value\"\": \"\"shorts\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Shorts\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
- mens_size,Size,,single_select,\"{\"\"value\"\": \"\"xs\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XS\"\"}|{\"\"value\"\": \"\"s\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"S\"\"}|{\"\"value\"\": \"\"m\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"M\"\"}|{\"\"value\"\": \"\"l\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"L\"\"}|{\"\"value\"\": \"\"xl\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XL\"\"}|{\"\"value\"\": \"\"xxl\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XXL\"\"}|{\"\"value\"\": \"\"xxxl\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XXXL\"\"}\",,,,,,,,,,,,1,,
  mileage_km,Mileage (km),,number,,,,,,,,,,,,,1,,
  mileage_unit,Mileage Unit,,single_select,\"{\"\"value\"\": \"\"km\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Kilometers (km)\"\"}|{\"\"value\"\": \"\"miles\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Miles (mi)\"\"}\",,,,,,,,,Auto-selected based on your location,,,1,,
  mileage_value,Mileage,,number,,,,,,,,,,Total distance traveled,,,1,,
  model-cars,Model,,single_select,\"{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,Model will populate based on selected make,,,1,,
  model-vehicles,Model,,text,,,,,,,,,,,,,1,,
@@ -175,11 +174,10 @@
  service_type-repair-maintenance,Service Type,,single_select,\"{\"\"value\"\": \"\"screen-repair\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Screen Repair\"\"}|{\"\"value\"\": \"\"battery\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Battery Replacement\"\"}|{\"\"value\"\": \"\"water-damage\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Water Damage\"\"}|{\"\"value\"\": \"\"software\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Software Issues\"\"}|{\"\"value\"\": \"\"charging-port\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Charging Port\"\"}|{\"\"value\"\": \"\"speaker-mic\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Speaker/Mic Repair\"\"}|{\"\"value\"\": \"\"unlocking\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Unlocking\"\"}|{\"\"value\"\": \"\"data-recovery\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Data Recovery\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
  service_type-services,Service Type,,single_select,\"{\"\"value\"\": \"\"one_time\"\", \"\"label_en\"\": \"\"One-time\"\"}|{\"\"value\"\": \"\"recurring\"\", \"\"label_en\"\": \"\"Recurring\"\"}|{\"\"value\"\": \"\"project\"\", \"\"label_en\"\": \"\"Project-based\"\"}\",,,,,,,,,,,,1,,
  shoe_gender,Gender,,single_select,\"{\"\"value\"\": \"\"men\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Men\"\"}|{\"\"value\"\": \"\"women\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Women\"\"}|{\"\"value\"\": \"\"unisex\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Unisex\"\"}|{\"\"value\"\": \"\"kids\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Kids\"\"}\",,,,,,,,,,,,1,,
  shoe_size,Shoe Size,,single_select,\"{\"\"value\"\": \"\"35\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"35\"\"}|{\"\"value\"\": \"\"36\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"36\"\"}|{\"\"value\"\": \"\"37\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"37\"\"}|{\"\"value\"\": \"\"38\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"38\"\"}|{\"\"value\"\": \"\"39\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"39\"\"}|{\"\"value\"\": \"\"40\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"40\"\"}|{\"\"value\"\": \"\"41\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"41\"\"}|{\"\"value\"\": \"\"42\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"42\"\"}|{\"\"value\"\": \"\"43\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"43\"\"}|{\"\"value\"\": \"\"44\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"44\"\"}|{\"\"value\"\": \"\"45\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"45\"\"}|{\"\"value\"\": \"\"46\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"46\"\"}|{\"\"value\"\": \"\"47\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"47+\"\"}\",,,,,,,,,,,,1,,
  shoe_type,Shoe Type,,single_select,\"{\"\"value\"\": \"\"sneakers\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sneakers\"\"}|{\"\"value\"\": \"\"boots\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Boots\"\"}|{\"\"value\"\": \"\"sandals\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sandals\"\"}|{\"\"value\"\": \"\"heels\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Heels\"\"}|{\"\"value\"\": \"\"loafers\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Loafers\"\"}|{\"\"value\"\": \"\"athletic\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Athletic\"\"}|{\"\"value\"\": \"\"formal\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Formal\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
- size,Size,,single_select,\"{\"\"value\"\": \"\"xs\"\", \"\"label_en\"\": \"\"XS\"\"}|{\"\"value\"\": \"\"s\"\", \"\"label_en\"\": \"\"S\"\"}|{\"\"value\"\": \"\"m\"\", \"\"label_en\"\": \"\"M\"\"}|{\"\"value\"\": \"\"l\"\", \"\"label_en\"\": \"\"L\"\"}|{\"\"value\"\": \"\"xl\"\", \"\"label_en\"\": \"\"XL\"\"}|{\"\"value\"\": \"\"xxl\"\", \"\"label_en\"\": \"\"XXL\"\"}\",,,,,,,,,,,,1,,
  size_sqm,Size (sqm),,number,,,,,,,,,,,,,1,,
  skin_type,Skin Type,,single_select,\"{\"\"value\"\": \"\"all\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"All Skin Types\"\"}|{\"\"value\"\": \"\"oily\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Oily\"\"}|{\"\"value\"\": \"\"dry\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Dry\"\"}|{\"\"value\"\": \"\"combination\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Combination\"\"}|{\"\"value\"\": \"\"sensitive\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sensitive\"\"}|{\"\"value\"\": \"\"normal\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Normal\"\"}\",,,,,,,,,,,,1,,
  skincare_type,Product Type,,single_select,\"{\"\"value\"\": \"\"cleanser\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Cleanser\"\"}|{\"\"value\"\": \"\"moisturizer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Moisturizer\"\"}|{\"\"value\"\": \"\"serum\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Serum\"\"}|{\"\"value\"\": \"\"toner\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Toner\"\"}|{\"\"value\"\": \"\"sunscreen\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sunscreen\"\"}|{\"\"value\"\": \"\"mask\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Face Mask\"\"}|{\"\"value\"\": \"\"eye-cream\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Eye Cream\"\"}|{\"\"value\"\": \"\"exfoliator\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Exfoliator\"\"}|{\"\"value\"\": \"\"acne\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Acne Treatment\"\"}|{\"\"value\"\": \"\"anti-aging\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Anti-Aging\"\"}|{\"\"value\"\": \"\"set\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Set/Kit\"\"}\",,,,,,,,,,,,1,,
  sport,Sport,,single_select,\"{\"\"value\"\": \"\"running\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Running\"\"}|{\"\"value\"\": \"\"cycling\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Cycling\"\"}|{\"\"value\"\": \"\"swimming\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Swimming\"\"}|{\"\"value\"\": \"\"basketball\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Basketball\"\"}|{\"\"value\"\": \"\"soccer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Soccer\"\"}|{\"\"value\"\": \"\"tennis\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Tennis\"\"}|{\"\"value\"\": \"\"golf\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Golf\"\"}|{\"\"value\"\": \"\"fitness\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Fitness\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
  sport_type,Sport,,single_select,\"{\"\"value\"\": \"\"football\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Football\"\"}|{\"\"value\"\": \"\"basketball\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Basketball\"\"}|{\"\"value\"\": \"\"tennis\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Tennis\"\"}|{\"\"value\"\": \"\"golf\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Golf\"\"}|{\"\"value\"\": \"\"swimming\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Swimming\"\"}|{\"\"value\"\": \"\"cycling\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Cycling\"\"}|{\"\"value\"\": \"\"running\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Running\"\"}|{\"\"value\"\": \"\"yoga\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Yoga\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
@@ -200,11 +198,10 @@
  voltage,Voltage,,single_select,\"{\"\"value\"\": \"\"220v\"\", \"\"label_en\"\": \"\"220 V\"\"}|{\"\"value\"\": \"\"110v\"\", \"\"label_en\"\": \"\"110 V\"\"}|{\"\"value\"\": \"\"380v_three_phase\"\", \"\"label_en\"\": \"\"380 V three-phase\"\"}\",,,,,,,,,,,,0,,
  warranty,Warranty,,boolean,,,,,,,,,,,,,2,,
  water_type,Water Type,,single_select,\"{\"\"value\"\": \"\"freshwater\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Freshwater\"\"}|{\"\"value\"\": \"\"saltwater\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Saltwater\"\"}|{\"\"value\"\": \"\"brackish\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Brackish\"\"}\",,,,,,,,,,,,1,,
  weight_capacity,Weight Capacity,,single_select,\"{\"\"value\"\": \"\"100kg\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Up to 100 kg\"\"}|{\"\"value\"\": \"\"150kg\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Up to 150 kg\"\"}|{\"\"value\"\": \"\"200kg\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Up to 200 kg\"\"}|{\"\"value\"\": \"\"200plus\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"200+ kg\"\"}\",,,,,,,,,Maximum user weight supported,,,1,,
  womens_clothing_type,Clothing Type,,single_select,\"{\"\"value\"\": \"\"dress\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Dress\"\"}|{\"\"value\"\": \"\"top\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Top\"\"}|{\"\"value\"\": \"\"blouse\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Blouse\"\"}|{\"\"value\"\": \"\"pants\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Pants\"\"}|{\"\"value\"\": \"\"skirt\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Skirt\"\"}|{\"\"value\"\": \"\"jacket\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jacket\"\"}|{\"\"value\"\": \"\"sweater\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sweater\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
- womens_size,Size,,single_select,\"{\"\"value\"\": \"\"xs\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XS\"\"}|{\"\"value\"\": \"\"s\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"S\"\"}|{\"\"value\"\": \"\"m\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"M\"\"}|{\"\"value\"\": \"\"l\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"L\"\"}|{\"\"value\"\": \"\"xl\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XL\"\"}|{\"\"value\"\": \"\"xxl\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XXL\"\"}|{\"\"value\"\": \"\"plus-size\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Plus Size\"\"}\",,,,,,,,,,,,1,,
  year,Year,,number,,,,,,,,,,,,,1,,
  year_built,Year Built,,number,,,,,,,,,,Year the house was constructed,,,1,,
  zoning,Zoning / Land Use,,single_select,\"{\"\"value\"\": \"\"residential\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Residential\"\"}|{\"\"value\"\": \"\"commercial\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Commercial\"\"}|{\"\"value\"\": \"\"agricultural\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Agricultural\"\"}|{\"\"value\"\": \"\"industrial\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Industrial\"\"}|{\"\"value\"\": \"\"mixed-use\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mixed Use\"\"}|{\"\"value\"\": \"\"recreational\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Recreational\"\"}\",,,,,,,,,What is the land zoned for?,,,1,,
  ",
--- further error 1 ---
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 3
+ Received  + 0

@@ -125,11 +125,10 @@
  make-cars,Make,,single_select,\"{\"\"value\"\": \"\"acura\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Acura\"\"}|{\"\"value\"\": \"\"alfa_romeo\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Alfa Romeo\"\"}|{\"\"value\"\": \"\"aston_martin\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Aston Martin\"\"}|{\"\"value\"\": \"\"audi\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Audi\"\"}|{\"\"value\"\": \"\"baic\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"BAIC\"\"}|{\"\"value\"\": \"\"bajaj\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Bajaj\"\"}|{\"\"value\"\": \"\"bentley\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Bentley\"\"}|{\"\"value\"\": \"\"bmw\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"BMW\"\"}|{\"\"value\"\": \"\"brilliance\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Brilliance\"\"}|{\"\"value\"\": \"\"bugatti\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Bugatti\"\"}|{\"\"value\"\": \"\"buick\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Buick\"\"}|{\"\"value\"\": \"\"byd\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"BYD\"\"}|{\"\"value\"\": \"\"cadillac\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Cadillac\"\"}|{\"\"value\"\": \"\"changan\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Changan\"\"}|{\"\"value\"\": \"\"chery\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Chery\"\"}|{\"\"value\"\": \"\"chevrolet\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Chevrolet\"\"}|{\"\"value\"\": \"\"chrysler\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Chrysler\"\"}|{\"\"value\"\": \"\"citroen\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Citroën\"\"}|{\"\"value\"\": \"\"dacia\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Dacia\"\"}|{\"\"value\"\": \"\"daewoo\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Daewoo\"\"}|{\"\"value\"\": \"\"daihatsu\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Daihatsu\"\"}|{\"\"value\"\": \"\"datsun\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Datsun\"\"}|{\"\"value\"\": \"\"dodge\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Dodge\"\"}|{\"\"value\"\": \"\"dongfeng\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Dongfeng\"\"}|{\"\"value\"\": \"\"faw\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"FAW\"\"}|{\"\"value\"\": \"\"ferrari\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Ferrari\"\"}|{\"\"value\"\": \"\"fiat\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Fiat\"\"}|{\"\"value\"\": \"\"force_motors\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Force Motors\"\"}|{\"\"value\"\": \"\"ford\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Ford\"\"}|{\"\"value\"\": \"\"foton\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Foton\"\"}|{\"\"value\"\": \"\"gac\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"GAC\"\"}|{\"\"value\"\": \"\"geely\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Geely\"\"}|{\"\"value\"\": \"\"genesis\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Genesis\"\"}|{\"\"value\"\": \"\"gmc\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"GMC\"\"}|{\"\"value\"\": \"\"great_wall\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Great Wall\"\"}|{\"\"value\"\": \"\"haval\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Haval\"\"}|{\"\"value\"\": \"\"higer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Higer\"\"}|{\"\"value\"\": \"\"hillman\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hillman\"\"}|{\"\"value\"\": \"\"hino\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hino\"\"}|{\"\"value\"\": \"\"holden\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Holden\"\"}|{\"\"value\"\": \"\"honda\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Honda\"\"}|{\"\"value\"\": \"\"hongqi\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hongqi\"\"}|{\"\"value\"\": \"\"hummer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hummer\"\"}|{\"\"value\"\": \"\"hyundai\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hyundai\"\"}|{\"\"value\"\": \"\"innoson\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Innoson\"\"}|{\"\"value\"\": \"\"infiniti\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Infiniti\"\"}|{\"\"value\"\": \"\"isuzu\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Isuzu\"\"}|{\"\"value\"\": \"\"iveco\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Iveco\"\"}|{\"\"value\"\": \"\"jac\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"JAC\"\"}|{\"\"value\"\": \"\"jaguar\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jaguar\"\"}|{\"\"value\"\": \"\"jeep\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jeep\"\"}|{\"\"value\"\": \"\"jmc\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"JMC\"\"}|{\"\"value\"\": \"\"kia\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Kia\"\"}|{\"\"value\"\": \"\"king_long\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"King Long\"\"}|{\"\"value\"\": \"\"koenigsegg\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Koenigsegg\"\"}|{\"\"value\"\": \"\"lada\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lada\"\"}|{\"\"value\"\": \"\"lamborghini\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lamborghini\"\"}|{\"\"value\"\": \"\"lancia\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lancia\"\"}|{\"\"value\"\": \"\"land_rover\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Land Rover\"\"}|{\"\"value\"\": \"\"lexus\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lexus\"\"}|{\"\"value\"\": \"\"lifan\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lifan\"\"}|{\"\"value\"\": \"\"lincoln\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lincoln\"\"}|{\"\"value\"\": \"\"lotus\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lotus\"\"}|{\"\"value\"\": \"\"mahindra\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mahindra\"\"}|{\"\"value\"\": \"\"man\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"MAN\"\"}|{\"\"value\"\": \"\"maruti_suzuki\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Maruti Suzuki\"\"}|{\"\"value\"\": \"\"maserati\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Maserati\"\"}|{\"\"value\"\": \"\"mazda\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mazda\"\"}|{\"\"value\"\": \"\"mclaren\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"McLaren\"\"}|{\"\"value\"\": \"\"mercedes_benz\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mercedes-Benz\"\"}|{\"\"value\"\": \"\"mercury\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mercury\"\"}|{\"\"value\"\": \"\"mg\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"MG\"\"}|{\"\"value\"\": \"\"mini\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mini\"\"}|{\"\"value\"\": \"\"mitsubishi\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mitsubishi\"\"}|{\"\"value\"\": \"\"morris\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Morris\"\"}|{\"\"value\"\": \"\"nissan\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Nissan\"\"}|{\"\"value\"\": \"\"oldsmobile\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Oldsmobile\"\"}|{\"\"value\"\": \"\"opel\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Opel\"\"}|{\"\"value\"\": \"\"peugeot\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Peugeot\"\"}|{\"\"value\"\": \"\"plymouth\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Plymouth\"\"}|{\"\"value\"\": \"\"pontiac\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Pontiac\"\"}|{\"\"value\"\": \"\"porsche\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Porsche\"\"}|{\"\"value\"\": \"\"proton\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Proton\"\"}|{\"\"value\"\": \"\"ram\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Ram\"\"}|{\"\"value\"\": \"\"renault\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Renault\"\"}|{\"\"value\"\": \"\"rolls_royce\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Rolls-Royce\"\"}|{\"\"value\"\": \"\"rover\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Rover\"\"}|{\"\"value\"\": \"\"saab\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Saab\"\"}|{\"\"value\"\": \"\"samsung\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Samsung\"\"}|{\"\"value\"\": \"\"scion\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Scion\"\"}|{\"\"value\"\": \"\"seat\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Seat\"\"}|{\"\"value\"\": \"\"sinotruk\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sinotruk\"\"}|{\"\"value\"\": \"\"skoda\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Skoda\"\"}|{\"\"value\"\": \"\"smart\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Smart\"\"}|{\"\"value\"\": \"\"ssangyong\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"SsangYong\"\"}|{\"\"value\"\": \"\"subaru\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Subaru\"\"}|{\"\"value\"\": \"\"suzuki\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Suzuki\"\"}|{\"\"value\"\": \"\"tata\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Tata\"\"}|{\"\"value\"\": \"\"tesla\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Tesla\"\"}|{\"\"value\"\": \"\"toyota\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Toyota\"\"}|{\"\"value\"\": \"\"uaz\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"UAZ\"\"}|{\"\"value\"\": \"\"vauxhall\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Vauxhall\"\"}|{\"\"value\"\": \"\"volkswagen\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Volkswagen\"\"}|{\"\"value\"\": \"\"volvo\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Volvo\"\"}|{\"\"value\"\": \"\"wuling\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Wuling\"\"}|{\"\"value\"\": \"\"yutong\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Yutong\"\"}|{\"\"value\"\": \"\"zhongtong\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Zhongtong\"\"}|{\"\"value\"\": \"\"zotye\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Zotye\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,Select your vehicle manufacturer,,,1,,
  make-vehicles,Make,,single_select,\"{\"\"value\"\": \"\"toyota\"\", \"\"label_en\"\": \"\"Toyota\"\"}|{\"\"value\"\": \"\"honda\"\", \"\"label_en\"\": \"\"Honda\"\"}|{\"\"value\"\": \"\"ford\"\", \"\"label_en\"\": \"\"Ford\"\"}|{\"\"value\"\": \"\"chevrolet\"\", \"\"label_en\"\": \"\"Chevrolet\"\"}|{\"\"value\"\": \"\"bmw\"\", \"\"label_en\"\": \"\"BMW\"\"}|{\"\"value\"\": \"\"mercedes\"\", \"\"label_en\"\": \"\"Mercedes-Benz\"\"}|{\"\"value\"\": \"\"audi\"\", \"\"label_en\"\": \"\"Audi\"\"}|{\"\"value\"\": \"\"volkswagen\"\", \"\"label_en\"\": \"\"Volkswagen\"\"}|{\"\"value\"\": \"\"nissan\"\", \"\"label_en\"\": \"\"Nissan\"\"}|{\"\"value\"\": \"\"hyundai\"\", \"\"label_en\"\": \"\"Hyundai\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
  makeup_type,Product Type,,single_select,\"{\"\"value\"\": \"\"foundation\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Foundation\"\"}|{\"\"value\"\": \"\"concealer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Concealer\"\"}|{\"\"value\"\": \"\"powder\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Powder\"\"}|{\"\"value\"\": \"\"blush\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Blush\"\"}|{\"\"value\"\": \"\"bronzer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Bronzer\"\"}|{\"\"value\"\": \"\"highlighter\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Highlighter\"\"}|{\"\"value\"\": \"\"lips\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lipstick/Lip Gloss\"\"}|{\"\"value\"\": \"\"mascara\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mascara\"\"}|{\"\"value\"\": \"\"eyeliner\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Eyeliner\"\"}|{\"\"value\"\": \"\"eyeshadow\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Eyeshadow\"\"}|{\"\"value\"\": \"\"brows\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Brow Products\"\"}|{\"\"value\"\": \"\"tools\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Makeup Tools\"\"}|{\"\"value\"\": \"\"set\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Set/Palette\"\"}\",,,,,,,,,,,,1,,
  material,Material,,text,,,,,,,,,,,,,1,,
  mens_clothing_type,Clothing Type,,single_select,\"{\"\"value\"\": \"\"shirt\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Shirt\"\"}|{\"\"value\"\": \"\"t-shirt\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"T-Shirt\"\"}|{\"\"value\"\": \"\"pants\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Pants\"\"}|{\"\"value\"\": \"\"jeans\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jeans\"\"}|{\"\"value\"\": \"\"jacket\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jacket\"\"}|{\"\"value\"\": \"\"suit\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Suit\"\"}|{\"\"value\"\": \"\"sweater\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sweater\"\"}|{\"\"value\"\": \"\"shorts\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Shorts\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
- mens_size,Size,,single_select,\"{\"\"value\"\": \"\"xs\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XS\"\"}|{\"\"value\"\": \"\"s\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"S\"\"}|{\"\"value\"\": \"\"m\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"M\"\"}|{\"\"value\"\": \"\"l\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"L\"\"}|{\"\"value\"\": \"\"xl\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XL\"\"}|{\"\"value\"\": \"\"xxl\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XXL\"\"}|{\"\"value\"\": \"\"xxxl\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XXXL\"\"}\",,,,,,,,,,,,1,,
  mileage_km,Mileage (km),,number,,,,,,,,,,,,,1,,
  mileage_unit,Mileage Unit,,single_select,\"{\"\"value\"\": \"\"km\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Kilometers (km)\"\"}|{\"\"value\"\": \"\"miles\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Miles (mi)\"\"}\",,,,,,,,,Auto-selected based on your location,,,1,,
  mileage_value,Mileage,,number,,,,,,,,,,Total distance traveled,,,1,,
  model-cars,Model,,single_select,\"{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,Model will populate based on selected make,,,1,,
  model-vehicles,Model,,text,,,,,,,,,,,,,1,,
@@ -175,11 +174,10 @@
  service_type-repair-maintenance,Service Type,,single_select,\"{\"\"value\"\": \"\"screen-repair\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Screen Repair\"\"}|{\"\"value\"\": \"\"battery\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Battery Replacement\"\"}|{\"\"value\"\": \"\"water-damage\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Water Damage\"\"}|{\"\"value\"\": \"\"software\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Software Issues\"\"}|{\"\"value\"\": \"\"charging-port\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Charging Port\"\"}|{\"\"value\"\": \"\"speaker-mic\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Speaker/Mic Repair\"\"}|{\"\"value\"\": \"\"unlocking\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Unlocking\"\"}|{\"\"value\"\": \"\"data-recovery\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Data Recovery\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
  service_type-services,Service Type,,single_select,\"{\"\"value\"\": \"\"one_time\"\", \"\"label_en\"\": \"\"One-time\"\"}|{\"\"value\"\": \"\"recurring\"\", \"\"label_en\"\": \"\"Recurring\"\"}|{\"\"value\"\": \"\"project\"\", \"\"label_en\"\": \"\"Project-based\"\"}\",,,,,,,,,,,,1,,
```

Context:

```text
          - heading "Strings — አማርኛ" [level=1] [ref=e254]
      - main [ref=e249]:
        - generic [ref=e251]:
          - generic [ref=e255]:
            - generic [ref=e256]: Translation scope
            - group "Translation scope" [ref=e257]:
              - button "Interface" [ref=e258] [cursor=pointer]:
                - generic [ref=e259]: Interface
              - button "Data" [pressed] [ref=e260] [cursor=pointer]:
                - img
                - generic [ref=e261]: Data
              - button "Term list" [ref=e262] [cursor=pointer]:
                - generic [ref=e263]: Term list
          - paragraph [ref=e264]: Content coverage is a meter only; publishing a language still depends on interface strings.
          - generic [ref=e265]:
            - paragraph [ref=e266]: "Content names approved: 102 of 360."
            - paragraph [ref=e267]: Machine translations of content names are provisional — approve them before they ship.
            - generic [ref=e268]:
              - generic [ref=e269]:
                - button "AI-fill untranslated among filtered (1)" [ref=e271] [cursor=pointer]
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

83 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 9 | shard 1, shard 11 |
| `screening-start screening job [account id] first refused transport` | 6 | shard 1, shard 11, shard 15 |
| `categories badHeader` (quiet) | 4 | shard 5, shard 7 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 7 |
| `definitions badHeader` (quiet) | 4 | shard 5, shard 16 |
| `definitions wrongFile` (quiet) | 4 | shard 5, shard 16 |
| `screening-start screening job [account id] second refused transport` | 4 | shard 15 |
| `categories file too large` (quiet) | 2 | shard 5 |
| `categories nulByte` (quiet) | 2 | shard 5 |
| `categories unknownColumn` (quiet) | 2 | shard 5 |
| `countries badHeader` (quiet) | 2 | shard 5 |
| `countries nulByte` (quiet) | 2 | shard 5 |
| `countries tooManyRows` (quiet) | 2 | shard 5 |
| `countries unknownColumn` (quiet) | 2 | shard 5 |
| `countries wrongFile` (quiet) | 2 | shard 5 |
| `definitions nulByte` (quiet) | 2 | shard 5 |
| `definitions tooManyRows` (quiet) | 2 | shard 5 |
| `definitions unknownColumn` (quiet) | 2 | shard 5 |
| `links unknownColumn` (quiet) | 2 | shard 5 |
| `locations badHeader` (quiet) | 2 | shard 5 |
| `locations file too large` (quiet) | 2 | shard 5 |
| `locations nulByte` (quiet) | 2 | shard 5 |
| `locations unknownColumn` (quiet) | 2 | shard 5 |
| `locations wrongFile` (quiet) | 2 | shard 5 |
| `strings badHeader` (quiet) | 2 | shard 5 |
| `strings emptyFile` (quiet) | 2 | shard 5 |
| `strings nulByte` (quiet) | 2 | shard 5 |
| `strings tooManyRows` (quiet) | 2 | shard 5 |
| `strings unknownColumn` (quiet) | 2 | shard 5 |
| `strings wrongFile` (quiet) | 2 | shard 5 |
| `catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>` | 1 | shard 13 |
| `screening-start screening job [account id] apply refused transport` | 1 | shard 6 |

Quiet (allowlisted): categories badHeader ×4 · categories wrongFile ×4 · definitions badHeader ×4 · definitions wrongFile ×4 · categories file too large ×2 · categories nulByte ×2 · categories unknownColumn ×2 · countries badHeader ×2 · countries nulByte ×2 · countries tooManyRows ×2 · countries unknownColumn ×2 · countries wrongFile ×2 · definitions nulByte ×2 · definitions tooManyRows ×2 · definitions unknownColumn ×2 · links unknownColumn ×2 · locations badHeader ×2 · locations file too large ×2 · locations nulByte ×2 · locations unknownColumn ×2 · locations wrongFile ×2 · strings badHeader ×2 · strings emptyFile ×2 · strings nulByte ×2 · strings tooManyRows ×2 · strings unknownColumn ×2 · strings wrongFile ×2

Off the allowlist:

### screening-start screening job [account id] rules refused transport

- Count: 9 · Sources: shard 1, shard 11
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×3 · FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · PR-3 a complete draft publishes to screening and never to active ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 6 · Sources: shard 1, shard 11, shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-16 publish_listing refuses without the exact certified set and records the ce ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-24 a seller without a public name, or a person without a first name, is refus ×2 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 4 · Sources: shard 15
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-34 a scratch market holding a scratch document with one published version is  ×1 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×1 · LGC-8 Publish refused for an owed acceptance goes to the acceptance with the dra ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): MSJ-3 a message the judge never answered is delivered by the fallback once both  ×1 · MSJ-4 a new account's message is judged at once and, with no answer from the jud ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/attributes/import catalog_find_refresh: insert or update on table "find_refresh_queue" violates foreign key constraint "find_refresh_queue_listing_id_fkey"
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-12 the frozen facts and legal_scheduled: the version in force and the one ahe ×1 · SST-5 the screen route answers at once; with the two screening switches shut (a  ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] apply refused transport
```

## Accessibility (DEC-084)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

Gating — fails the run: 0 violation(s) on 0 page check(s)

Allowed by an allowance line: 0 violation(s) on 0 page check(s)

Clean page checks: 212 of 212

## Timing (DEC-087, non-gating)

Results read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

| Source | Started (UTC) | Wall time |
| --- | --- | --- |
| smoke | 2027-01-02T04:13:20.899Z | 6.2 min |
| email | 2027-01-02T04:12:53.860Z | 0.3 min |
| webkit | 2027-01-02T04:14:19.265Z | 13.5 min |
| shard 1 | 2027-01-02T04:13:19.069Z | 11.8 min |
| shard 2 | 2027-01-02T04:14:16.042Z | 11.4 min |
| shard 3 | 2027-01-02T04:13:40.203Z | 11.9 min |
| shard 4 | 2027-01-02T04:13:14.150Z | 11.7 min |
| shard 5 | 2027-01-02T04:13:29.862Z | 8.9 min |
| shard 6 | 2027-01-02T04:13:32.946Z | 9.2 min |
| shard 7 | 2027-01-02T04:14:29.667Z | 13.2 min |
| shard 8 | 2027-01-02T04:13:21.008Z | 9.8 min |
| shard 9 | 2027-01-02T04:14:25.894Z | 12.3 min |
| shard 10 | 2027-01-02T04:14:36.581Z | 8.8 min |
| shard 11 | 2027-01-02T04:13:41.480Z | 10.6 min |
| shard 12 | 2027-01-02T04:14:37.355Z | 12.1 min |
| shard 13 | 2027-01-02T04:14:28.069Z | 12.4 min |
| shard 14 | 2027-01-02T04:16:49.492Z | 13.2 min |
| shard 15 | 2027-01-02T04:13:45.917Z | 11.6 min |
| shard 16 | 2027-01-02T04:17:16.769Z | 9.1 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-people.spec.ts` | 30 | 11.5 min | shard 1 |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.2 min | shard 4 |
| `shell.spec.ts` | 234 | 10.2 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 10.1 min | shard 3 |
| `admin-services.spec.ts` | 48 | 8.1 min | smoke, shard 12 |
| `admin-translations-console.spec.ts` | 50 | 8.1 min | smoke, shard 7 |
| `admin-attributes-library.spec.ts` | 42 | 7.9 min | shard 9 |
| `admin-screening.spec.ts` | 64 | 7.1 min | webkit, shard 14 |
| `admin-categories-console.spec.ts` | 36 | 6.9 min | shard 14 |
| `admin-roles.spec.ts` | 32 | 6.6 min | shard 11 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 6.5 min | shard 8 |
| `auth-signout.spec.ts` | 48 | 6.4 min | webkit, shard 15 |
| `post-wizard-bundle2.spec.ts` | 70 | 6.4 min | shard 13 |
| `admin-listings.spec.ts` | 82 | 6.3 min | webkit, shard 6 |
| `dialogs.spec.ts` | 36 | 6.2 min | webkit, shard 3 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.8 min | shard 7 |
| `feed-screens.spec.ts` | 42 | 5.4 min | webkit, shard 12 |
| `admin-locations.spec.ts` | 46 | 5.4 min | shard 10 |
| `admin-attributes-links.spec.ts` | 34 | 5.2 min | shard 15 |
| `ad-page.spec.ts` | 104 | 5.2 min | webkit, shard 2 |
| `admin-attributes-editor.spec.ts` | 38 | 5.2 min | shard 13 |
| `failure-crawl-public.spec.ts` | 38 | 5.1 min | shard 11 |
| `admin-users.spec.ts` | 28 | 4.9 min | shard 12 |
| `post-wizard-specs.spec.ts` | 82 | 4.8 min | shard 16 |
| `post-wizard-where.spec.ts` | 32 | 4.7 min | shard 15 |
| `post-wizard-category.spec.ts` | 54 | 4.6 min | webkit, shard 7 |
| `post-wizard-pricing.spec.ts` | 52 | 4.6 min | shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.6 min | shard 13 |
| `import-security.spec.ts` | 36 | 4.6 min | shard 5 |
| `post-wizard-place.spec.ts` | 40 | 4.6 min | shard 16 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.6 min | shard 9 |
| `photo-pipeline.spec.ts` | 74 | 4.5 min | webkit, shard 8 |
| `failure-crawl-member-account.spec.ts` | 24 | 4.3 min | shard 7 |
| `viewing-place.spec.ts` | 22 | 4.2 min | shard 5 |
| `failure-crawl-admin-content.spec.ts` | 8 | 4.2 min | shard 10 |
| `failure-crawl-member-public.spec.ts` | 20 | 4.2 min | shard 9 |
| `admin-monetisation.spec.ts` | 34 | 4.1 min | smoke, shard 3 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 6 |
| `admin-translations-governance.spec.ts` | 36 | 4.0 min | smoke, shard 10 |
| `my-listings-ad.spec.ts` | 38 | 3.6 min | shard 11 |
| `mfa-stepup.spec.ts` | 28 | 3.5 min | webkit, shard 16 |
| `post-wizard-resets.spec.ts` | 34 | 3.4 min | shard 9 |
| `choice-lists.spec.ts` | 96 | 3.2 min | shard 6 |
| `legal-admin.spec.ts` | 48 | 3.1 min | shard 8 |
| `admin-guides.spec.ts` | 28 | 3.0 min | shard 4 |
| `one-line-slots-admin.spec.ts` | 26 | 3.0 min | shard 8 |
| `admin-countries.spec.ts` | 20 | 2.9 min | smoke, shard 11 |
| `sage-bands.spec.ts` | 76 | 2.8 min | shard 10 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 6 |
| `sage-ad-page.spec.ts` | 34 | 2.7 min | webkit, shard 15 |
| `admin-translations-data.spec.ts` | 10 | 2.7 min | shard 14 |
| `admin-shell.spec.ts` | 12 | 2.6 min | shard 13 |
| `legal-certify.spec.ts` | 50 | 2.4 min | shard 15 |
| `posting-routes.spec.ts` | 80 | 2.4 min | shard 1 |
| `search-rules.spec.ts` | 14 | 2.3 min | shard 5 |
| `admin-audit.spec.ts` | 18 | 2.3 min | shard 4 |
| `admin-categories-home.spec.ts` | 10 | 2.1 min | shard 12 |
| `exchange-rates.spec.ts` | 10 | 2.1 min | shard 2 |
| `find-bar.spec.ts` | 14 | 2.0 min | shard 5 |
| `admin-attributes-import.spec.ts` | 44 | 1.9 min | shard 16 |
| `saved-searches.spec.ts` | 32 | 1.8 min | shard 12 |
| `screening-pipeline.spec.ts` | 46 | 1.8 min | smoke, shard 14 |
| `sage-tiers.spec.ts` | 52 | 1.7 min | webkit, shard 4 |
| `admin-categories-images.spec.ts` | 6 | 1.6 min | smoke, webkit, shard 3 |
| `phone-frame.spec.ts` | 30 | 1.5 min | shard 2 |
| `my-listings-page.spec.ts` | 24 | 1.5 min | webkit, shard 9 |
| `my-listings-promote.spec.ts` | 10 | 1.3 min | shard 16 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 7 |
| `house-style.spec.ts` | 18 | 1.2 min | shard 13 |
| `search.spec.ts` | 44 | 1.2 min | webkit, shard 10 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 14 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 4 |
| `posting-routes-catalog.spec.ts` | 32 | 1.1 min | shard 8 |
| `press.spec.ts` | 22 | 1.0 min | shard 1 |
| `name-check-queue.spec.ts` | 8 | 1.0 min | smoke, shard 1 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.9 min | shard 15 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 12 |
| `my-listings-levels.spec.ts` | 28 | 0.9 min | shard 11 |
| `post-wizard-market.spec.ts` | 4 | 0.9 min | shard 7 |
| `post-wizard-removed.spec.ts` | 4 | 0.8 min | shard 13 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 16 |
| `app-worker.spec.ts` | 16 | 0.8 min | webkit, shard 9 |
| `my-listings-doors.spec.ts` | 36 | 0.8 min | shard 9 |
| `settings.spec.ts` | 16 | 0.7 min | shard 8 |
| `layout.spec.ts` | 18 | 0.7 min | webkit, shard 13 |
| `legal-doors.spec.ts` | 34 | 0.7 min | smoke, shard 6 |
| `find.spec.ts` | 32 | 0.6 min | shard 1 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 9 |
| `post-wizard-finder.spec.ts` | 8 | 0.6 min | shard 13 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 7 |
| `my-listings-screening.spec.ts` | 14 | 0.6 min | shard 3 |
| `messages-seller-tools.spec.ts` | 30 | 0.6 min | shard 7 |
| `post-wizard-details.spec.ts` | 8 | 0.6 min | shard 11 |
| `legal-pages.spec.ts` | 14 | 0.6 min | shard 12 |
| `permissions-move.spec.ts` | 8 | 0.6 min | shard 5 |
| `shell-bands.spec.ts` | 16 | 0.5 min | smoke, shard 9 |
| `messages-safety.spec.ts` | 26 | 0.5 min | shard 2 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 6 |
| `notifications-core.spec.ts` | 20 | 0.4 min | shard 14 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 2 |
| `ad-page-doors.spec.ts` | 30 | 0.4 min | shard 3 |
| `post-wizard-session.spec.ts` | 4 | 0.4 min | shard 8 |
| `one-line-slots.spec.ts` | 10 | 0.4 min | shard 11 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 11 |
| `posting-routes-dials.spec.ts` | 14 | 0.4 min | shard 15 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 10 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 16 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 11 |
| `page-head.spec.ts` | 4 | 0.4 min | shard 12 |
| `admin-listings-detail.spec.ts` | 4 | 0.4 min | shard 5 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 10 |
| `notice-control.spec.ts` | 14 | 0.4 min | shard 15 |
| `screening-judge.spec.ts` | 24 | 0.3 min | shard 6 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 4 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 14 |
| `screening-readings.spec.ts` | 18 | 0.3 min | shard 3 |
| `feed-index.spec.ts` | 30 | 0.3 min | shard 7 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 2 |
| `security-headers.spec.ts` | 6 | 0.3 min | shard 10 |
| `shops-deny.spec.ts` | 10 | 0.3 min | shard 16 |
| `post-wizard-units.spec.ts` | 4 | 0.3 min | shard 16 |
| `posting-routes-identity.spec.ts` | 4 | 0.3 min | shard 7 |
| `account-saved.spec.ts` | 4 | 0.3 min | shard 12 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `auth-reset.spec.ts` | 7 | 0.2 min | shard 1 |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `legal-history.spec.ts` | 6 | 0.2 min | shard 8 |
| `admin-ai-calls.spec.ts` | 2 | 0.2 min | shard 14 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 4 |
| `messages-judge.spec.ts` | 12 | 0.2 min | shard 13 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 15 |
| `screening-test-sets.spec.ts` | 6 | 0.2 min | shard 4 |
| `rbac.spec.ts` | 6 | 0.2 min | shard 5 |
| `feed-route.spec.ts` | 22 | 0.2 min | shard 8 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 6 |
| `screening-words.spec.ts` | 8 | 0.2 min | shard 2 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 1 |
| `shell-table-law.spec.ts` | 2 | 0.2 min | shard 14 |
| `desk-writer.spec.ts` | 8 | 0.2 min | shard 9 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 2 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 5 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 4 |
| `door-refusals.spec.ts` | 14 | 0.2 min | shard 10 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 5 |
| `shops.spec.ts` | 6 | 0.2 min | shard 8 |
| `category-image-routes.spec.ts` | 12 | 0.1 min | shard 6 |
| `admin-ai-providers.spec.ts` | 12 | 0.1 min | shard 15 |
| `overlays.spec.ts` | 8 | 0.1 min | shard 1 |
| `dark-cards.spec.ts` | 4 | 0.1 min | shard 6 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 7 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 11 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 10 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 13 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 13 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 12 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 3 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 11 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 2 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 3 |
| `offline.spec.ts` | 2 | 0.1 min | shard 12 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 5 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 1 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 16 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 1 |
| `auth-google.spec.ts` | 2 | 0.1 min | shard 9 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 4 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 15 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 14 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 3 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 6 |
| `geo.spec.ts` | 10 | 0.0 min | shard 8 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 10 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 10 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 324.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 178.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 134.5 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 116.0 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 101.4 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 92.0 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 91.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 91.3 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-78 /admin/translations/$lang as staff: loads clean and says every failed read | mobile-360 | 82.1 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 80.3 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 76.7 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.7 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 73.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.2 s |
| `failure-crawl-admin-content.spec.ts` › FCR-72 /admin/listings/$listingId as staff: loads clean and says every failed read | mobile-360 | 72.9 s |
