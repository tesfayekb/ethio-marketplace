# Last E2E failure (auto-generated — do not edit by hand)

last E2E run 52918217362 passed

- Run: https://github.com/tesfayekb/ethio-marketplace/actions/runs/52918217362
- Commit: `d2aef0f9a6bbbab64ea9431393d4c54f70704f2d`
- Attempt: 1
- Lanes: ran — no proven code tree: no green ci.yml run of this repository holds code-tree-46dc1354b5a0… (0 read)
- Repeat: nothing to repeat
- Measured lane spread (DEC-375 b): mean 633 s, largest 719 s (lane 14, +14 %); within the 25 % limit
- Written (UTC): 2026-12-31T07:20:55.743Z
- Post-test warnings: 57
- Flaky (passed on retry, DEC-030, non-gating): 2
- Errors outside any test (INC-589): none

## Flake ledger (DEC-030)

These tests FAILED then PASSED on retry. Retries are evidence, not concealment:
a test flaky 3× in 7 days gets an INC and root-cause work.

- FLAKY (passed on retry) · `webkit-390` · source `webkit` · mfa-stepup.spec.ts › U1f step-up authentication › MF-1 enroll: QR + secret shown, a generated code activates the factor — Test timeout of 60000ms exceeded.
- FLAKY (passed on retry) · `desktop-1280` · source `shard 15` · admin-translations-data.spec.ts › U4b translations console › TR-34 the Data roster names each row's identity and changes nothing else — Error: expect(received).toEqual(expected) // deep equality

## Flaky bodies (DEC-078)

### mfa-stepup.spec.ts › U1f step-up authentication › MF-1 enroll: QR + secret shown, a generated code activates the factor

- Source: `webkit`
- Project: `webkit-390`

```text
Test timeout of 60000ms exceeded.
--- further error 1 ---
Error: page.goto: Test timeout of 60000ms exceeded.
Call log:
  - navigating to "http://127.0.0.1:4173/settings", waiting until "load"


   at helpers/ui.ts:311

  309 |
  310 | export async function gotoReady(page: Page, path: string) {
> 311 |   await page.goto(path);
      |              ^
  312 |   await assertSsrHealthy(page);
  313 |   await waitForHydration(page);
  314 |   await assertNoStringifiedLeak(page, `gotoReady(${path})`);
    at gotoReady (/home/runner/work/ethio-marketplace/ethio-marketplace/e2e/helpers/ui.ts:311:14)
    at /home/runner/work/ethio-marketplace/ethio-marketplace/e2e/mfa-stepup.spec.ts:95:13
--- client errors of this attempt (DEC-177) ---
[client-error] request failed: GET /assets/impersonation-end-refusals-B0tYgslY.js (Load request cancelled)
[client-error] request failed: GET /assets/impersonation-banner-BN4LkmSe.js (Load request cancelled)
[client-error] request failed: GET /assets/useMutation-BXJ4K5ZK.js (Load request cancelled)
[client-error] request failed: GET /assets/impersonation-service-C9UR0XD_.js (Load request cancelled)
[client-error] request failed: GET /assets/use-impersonation-DNo9GOWQ.js (Load request cancelled)
```

Context:

```text
              - heading "All listings" [level=1] [ref=e185]:
        - main [ref=e182]:
          - generic [ref=e183]:
            - generic [ref=e184]:
                - generic [ref=e187]: All listings
              - button "Guide" [ref=e188] [cursor=pointer]:
                - img
                - text: Guide
            - generic [ref=e191]:
              - button "Filters" [ref=e192] [cursor=pointer]:
                - img
                - generic [ref=e193]: Filters
              - 'button "Sort: Recommended" [ref=e194] [cursor=pointer]':
                - img
                - generic [ref=e195]: "Sort: Recommended"
            - list [ref=e198]:
              - listitem [ref=e199]:
                - generic [ref=e201]:
                  - img [ref=e203]
                  - paragraph [ref=e205]: Be the first to advertise.
```

### admin-translations-data.spec.ts › U4b translations console › TR-34 the Data roster names each row's identity and changes nothing else

- Source: `shard 15`
- Project: `desktop-1280`

```text
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 3

@@ -125,10 +125,11 @@
  make-cars,Make,,single_select,\"{\"\"value\"\": \"\"acura\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Acura\"\"}|{\"\"value\"\": \"\"alfa_romeo\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Alfa Romeo\"\"}|{\"\"value\"\": \"\"aston_martin\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Aston Martin\"\"}|{\"\"value\"\": \"\"audi\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Audi\"\"}|{\"\"value\"\": \"\"baic\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"BAIC\"\"}|{\"\"value\"\": \"\"bajaj\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Bajaj\"\"}|{\"\"value\"\": \"\"bentley\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Bentley\"\"}|{\"\"value\"\": \"\"bmw\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"BMW\"\"}|{\"\"value\"\": \"\"brilliance\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Brilliance\"\"}|{\"\"value\"\": \"\"bugatti\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Bugatti\"\"}|{\"\"value\"\": \"\"buick\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Buick\"\"}|{\"\"value\"\": \"\"byd\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"BYD\"\"}|{\"\"value\"\": \"\"cadillac\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Cadillac\"\"}|{\"\"value\"\": \"\"changan\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Changan\"\"}|{\"\"value\"\": \"\"chery\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Chery\"\"}|{\"\"value\"\": \"\"chevrolet\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Chevrolet\"\"}|{\"\"value\"\": \"\"chrysler\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Chrysler\"\"}|{\"\"value\"\": \"\"citroen\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Citroën\"\"}|{\"\"value\"\": \"\"dacia\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Dacia\"\"}|{\"\"value\"\": \"\"daewoo\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Daewoo\"\"}|{\"\"value\"\": \"\"daihatsu\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Daihatsu\"\"}|{\"\"value\"\": \"\"datsun\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Datsun\"\"}|{\"\"value\"\": \"\"dodge\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Dodge\"\"}|{\"\"value\"\": \"\"dongfeng\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Dongfeng\"\"}|{\"\"value\"\": \"\"faw\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"FAW\"\"}|{\"\"value\"\": \"\"ferrari\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Ferrari\"\"}|{\"\"value\"\": \"\"fiat\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Fiat\"\"}|{\"\"value\"\": \"\"force_motors\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Force Motors\"\"}|{\"\"value\"\": \"\"ford\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Ford\"\"}|{\"\"value\"\": \"\"foton\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Foton\"\"}|{\"\"value\"\": \"\"gac\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"GAC\"\"}|{\"\"value\"\": \"\"geely\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Geely\"\"}|{\"\"value\"\": \"\"genesis\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Genesis\"\"}|{\"\"value\"\": \"\"gmc\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"GMC\"\"}|{\"\"value\"\": \"\"great_wall\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Great Wall\"\"}|{\"\"value\"\": \"\"haval\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Haval\"\"}|{\"\"value\"\": \"\"higer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Higer\"\"}|{\"\"value\"\": \"\"hillman\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hillman\"\"}|{\"\"value\"\": \"\"hino\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hino\"\"}|{\"\"value\"\": \"\"holden\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Holden\"\"}|{\"\"value\"\": \"\"honda\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Honda\"\"}|{\"\"value\"\": \"\"hongqi\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hongqi\"\"}|{\"\"value\"\": \"\"hummer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hummer\"\"}|{\"\"value\"\": \"\"hyundai\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hyundai\"\"}|{\"\"value\"\": \"\"innoson\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Innoson\"\"}|{\"\"value\"\": \"\"infiniti\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Infiniti\"\"}|{\"\"value\"\": \"\"isuzu\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Isuzu\"\"}|{\"\"value\"\": \"\"iveco\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Iveco\"\"}|{\"\"value\"\": \"\"jac\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"JAC\"\"}|{\"\"value\"\": \"\"jaguar\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jaguar\"\"}|{\"\"value\"\": \"\"jeep\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jeep\"\"}|{\"\"value\"\": \"\"jmc\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"JMC\"\"}|{\"\"value\"\": \"\"kia\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Kia\"\"}|{\"\"value\"\": \"\"king_long\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"King Long\"\"}|{\"\"value\"\": \"\"koenigsegg\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Koenigsegg\"\"}|{\"\"value\"\": \"\"lada\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lada\"\"}|{\"\"value\"\": \"\"lamborghini\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lamborghini\"\"}|{\"\"value\"\": \"\"lancia\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lancia\"\"}|{\"\"value\"\": \"\"land_rover\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Land Rover\"\"}|{\"\"value\"\": \"\"lexus\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lexus\"\"}|{\"\"value\"\": \"\"lifan\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lifan\"\"}|{\"\"value\"\": \"\"lincoln\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lincoln\"\"}|{\"\"value\"\": \"\"lotus\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lotus\"\"}|{\"\"value\"\": \"\"mahindra\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mahindra\"\"}|{\"\"value\"\": \"\"man\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"MAN\"\"}|{\"\"value\"\": \"\"maruti_suzuki\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Maruti Suzuki\"\"}|{\"\"value\"\": \"\"maserati\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Maserati\"\"}|{\"\"value\"\": \"\"mazda\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mazda\"\"}|{\"\"value\"\": \"\"mclaren\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"McLaren\"\"}|{\"\"value\"\": \"\"mercedes_benz\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mercedes-Benz\"\"}|{\"\"value\"\": \"\"mercury\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mercury\"\"}|{\"\"value\"\": \"\"mg\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"MG\"\"}|{\"\"value\"\": \"\"mini\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mini\"\"}|{\"\"value\"\": \"\"mitsubishi\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mitsubishi\"\"}|{\"\"value\"\": \"\"morris\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Morris\"\"}|{\"\"value\"\": \"\"nissan\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Nissan\"\"}|{\"\"value\"\": \"\"oldsmobile\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Oldsmobile\"\"}|{\"\"value\"\": \"\"opel\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Opel\"\"}|{\"\"value\"\": \"\"peugeot\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Peugeot\"\"}|{\"\"value\"\": \"\"plymouth\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Plymouth\"\"}|{\"\"value\"\": \"\"pontiac\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Pontiac\"\"}|{\"\"value\"\": \"\"porsche\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Porsche\"\"}|{\"\"value\"\": \"\"proton\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Proton\"\"}|{\"\"value\"\": \"\"ram\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Ram\"\"}|{\"\"value\"\": \"\"renault\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Renault\"\"}|{\"\"value\"\": \"\"rolls_royce\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Rolls-Royce\"\"}|{\"\"value\"\": \"\"rover\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Rover\"\"}|{\"\"value\"\": \"\"saab\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Saab\"\"}|{\"\"value\"\": \"\"samsung\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Samsung\"\"}|{\"\"value\"\": \"\"scion\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Scion\"\"}|{\"\"value\"\": \"\"seat\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Seat\"\"}|{\"\"value\"\": \"\"sinotruk\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sinotruk\"\"}|{\"\"value\"\": \"\"skoda\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Skoda\"\"}|{\"\"value\"\": \"\"smart\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Smart\"\"}|{\"\"value\"\": \"\"ssangyong\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"SsangYong\"\"}|{\"\"value\"\": \"\"subaru\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Subaru\"\"}|{\"\"value\"\": \"\"suzuki\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Suzuki\"\"}|{\"\"value\"\": \"\"tata\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Tata\"\"}|{\"\"value\"\": \"\"tesla\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Tesla\"\"}|{\"\"value\"\": \"\"toyota\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Toyota\"\"}|{\"\"value\"\": \"\"uaz\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"UAZ\"\"}|{\"\"value\"\": \"\"vauxhall\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Vauxhall\"\"}|{\"\"value\"\": \"\"volkswagen\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Volkswagen\"\"}|{\"\"value\"\": \"\"volvo\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Volvo\"\"}|{\"\"value\"\": \"\"wuling\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Wuling\"\"}|{\"\"value\"\": \"\"yutong\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Yutong\"\"}|{\"\"value\"\": \"\"zhongtong\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Zhongtong\"\"}|{\"\"value\"\": \"\"zotye\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Zotye\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,Select your vehicle manufacturer,,,1,,
  make-vehicles,Make,,single_select,\"{\"\"value\"\": \"\"toyota\"\", \"\"label_en\"\": \"\"Toyota\"\"}|{\"\"value\"\": \"\"honda\"\", \"\"label_en\"\": \"\"Honda\"\"}|{\"\"value\"\": \"\"ford\"\", \"\"label_en\"\": \"\"Ford\"\"}|{\"\"value\"\": \"\"chevrolet\"\", \"\"label_en\"\": \"\"Chevrolet\"\"}|{\"\"value\"\": \"\"bmw\"\", \"\"label_en\"\": \"\"BMW\"\"}|{\"\"value\"\": \"\"mercedes\"\", \"\"label_en\"\": \"\"Mercedes-Benz\"\"}|{\"\"value\"\": \"\"audi\"\", \"\"label_en\"\": \"\"Audi\"\"}|{\"\"value\"\": \"\"volkswagen\"\", \"\"label_en\"\": \"\"Volkswagen\"\"}|{\"\"value\"\": \"\"nissan\"\", \"\"label_en\"\": \"\"Nissan\"\"}|{\"\"value\"\": \"\"hyundai\"\", \"\"label_en\"\": \"\"Hyundai\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
  makeup_type,Product Type,,single_select,\"{\"\"value\"\": \"\"foundation\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Foundation\"\"}|{\"\"value\"\": \"\"concealer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Concealer\"\"}|{\"\"value\"\": \"\"powder\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Powder\"\"}|{\"\"value\"\": \"\"blush\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Blush\"\"}|{\"\"value\"\": \"\"bronzer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Bronzer\"\"}|{\"\"value\"\": \"\"highlighter\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Highlighter\"\"}|{\"\"value\"\": \"\"lips\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lipstick/Lip Gloss\"\"}|{\"\"value\"\": \"\"mascara\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mascara\"\"}|{\"\"value\"\": \"\"eyeliner\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Eyeliner\"\"}|{\"\"value\"\": \"\"eyeshadow\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Eyeshadow\"\"}|{\"\"value\"\": \"\"brows\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Brow Products\"\"}|{\"\"value\"\": \"\"tools\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Makeup Tools\"\"}|{\"\"value\"\": \"\"set\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Set/Palette\"\"}\",,,,,,,,,,,,1,,
  material,Material,,text,,,,,,,,,,,,,1,,
  mens_clothing_type,Clothing Type,,single_select,\"{\"\"value\"\": \"\"shirt\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Shirt\"\"}|{\"\"value\"\": \"\"t-shirt\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"T-Shirt\"\"}|{\"\"value\"\": \"\"pants\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Pants\"\"}|{\"\"value\"\": \"\"jeans\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jeans\"\"}|{\"\"value\"\": \"\"jacket\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jacket\"\"}|{\"\"value\"\": \"\"suit\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Suit\"\"}|{\"\"value\"\": \"\"sweater\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sweater\"\"}|{\"\"value\"\": \"\"shorts\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Shorts\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
+ mens_size,Size,,single_select,\"{\"\"value\"\": \"\"xs\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XS\"\"}|{\"\"value\"\": \"\"s\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"S\"\"}|{\"\"value\"\": \"\"m\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"M\"\"}|{\"\"value\"\": \"\"l\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"L\"\"}|{\"\"value\"\": \"\"xl\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XL\"\"}|{\"\"value\"\": \"\"xxl\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XXL\"\"}|{\"\"value\"\": \"\"xxxl\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XXXL\"\"}\",,,,,,,,,,,,1,,
  mileage_km,Mileage (km),,number,,,,,,,,,,,,,1,,
  mileage_unit,Mileage Unit,,single_select,\"{\"\"value\"\": \"\"km\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Kilometers (km)\"\"}|{\"\"value\"\": \"\"miles\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Miles (mi)\"\"}\",,,,,,,,,Auto-selected based on your location,,,1,,
  mileage_value,Mileage,,number,,,,,,,,,,Total distance traveled,,,1,,
  model-cars,Model,,single_select,\"{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,Model will populate based on selected make,,,1,,
  model-vehicles,Model,,text,,,,,,,,,,,,,1,,
@@ -174,10 +175,11 @@
  service_type-repair-maintenance,Service Type,,single_select,\"{\"\"value\"\": \"\"screen-repair\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Screen Repair\"\"}|{\"\"value\"\": \"\"battery\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Battery Replacement\"\"}|{\"\"value\"\": \"\"water-damage\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Water Damage\"\"}|{\"\"value\"\": \"\"software\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Software Issues\"\"}|{\"\"value\"\": \"\"charging-port\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Charging Port\"\"}|{\"\"value\"\": \"\"speaker-mic\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Speaker/Mic Repair\"\"}|{\"\"value\"\": \"\"unlocking\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Unlocking\"\"}|{\"\"value\"\": \"\"data-recovery\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Data Recovery\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
  service_type-services,Service Type,,single_select,\"{\"\"value\"\": \"\"one_time\"\", \"\"label_en\"\": \"\"One-time\"\"}|{\"\"value\"\": \"\"recurring\"\", \"\"label_en\"\": \"\"Recurring\"\"}|{\"\"value\"\": \"\"project\"\", \"\"label_en\"\": \"\"Project-based\"\"}\",,,,,,,,,,,,1,,
  shoe_gender,Gender,,single_select,\"{\"\"value\"\": \"\"men\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Men\"\"}|{\"\"value\"\": \"\"women\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Women\"\"}|{\"\"value\"\": \"\"unisex\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Unisex\"\"}|{\"\"value\"\": \"\"kids\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Kids\"\"}\",,,,,,,,,,,,1,,
  shoe_size,Shoe Size,,single_select,\"{\"\"value\"\": \"\"35\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"35\"\"}|{\"\"value\"\": \"\"36\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"36\"\"}|{\"\"value\"\": \"\"37\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"37\"\"}|{\"\"value\"\": \"\"38\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"38\"\"}|{\"\"value\"\": \"\"39\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"39\"\"}|{\"\"value\"\": \"\"40\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"40\"\"}|{\"\"value\"\": \"\"41\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"41\"\"}|{\"\"value\"\": \"\"42\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"42\"\"}|{\"\"value\"\": \"\"43\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"43\"\"}|{\"\"value\"\": \"\"44\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"44\"\"}|{\"\"value\"\": \"\"45\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"45\"\"}|{\"\"value\"\": \"\"46\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"46\"\"}|{\"\"value\"\": \"\"47\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"47+\"\"}\",,,,,,,,,,,,1,,
  shoe_type,Shoe Type,,single_select,\"{\"\"value\"\": \"\"sneakers\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sneakers\"\"}|{\"\"value\"\": \"\"boots\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Boots\"\"}|{\"\"value\"\": \"\"sandals\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sandals\"\"}|{\"\"value\"\": \"\"heels\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Heels\"\"}|{\"\"value\"\": \"\"loafers\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Loafers\"\"}|{\"\"value\"\": \"\"athletic\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Athletic\"\"}|{\"\"value\"\": \"\"formal\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Formal\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
+ size,Size,,single_select,\"{\"\"value\"\": \"\"xs\"\", \"\"label_en\"\": \"\"XS\"\"}|{\"\"value\"\": \"\"s\"\", \"\"label_en\"\": \"\"S\"\"}|{\"\"value\"\": \"\"m\"\", \"\"label_en\"\": \"\"M\"\"}|{\"\"value\"\": \"\"l\"\", \"\"label_en\"\": \"\"L\"\"}|{\"\"value\"\": \"\"xl\"\", \"\"label_en\"\": \"\"XL\"\"}|{\"\"value\"\": \"\"xxl\"\", \"\"label_en\"\": \"\"XXL\"\"}\",,,,,,,,,,,,1,,
  size_sqm,Size (sqm),,number,,,,,,,,,,,,,1,,
  skin_type,Skin Type,,single_select,\"{\"\"value\"\": \"\"all\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"All Skin Types\"\"}|{\"\"value\"\": \"\"oily\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Oily\"\"}|{\"\"value\"\": \"\"dry\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Dry\"\"}|{\"\"value\"\": \"\"combination\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Combination\"\"}|{\"\"value\"\": \"\"sensitive\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sensitive\"\"}|{\"\"value\"\": \"\"normal\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Normal\"\"}\",,,,,,,,,,,,1,,
  skincare_type,Product Type,,single_select,\"{\"\"value\"\": \"\"cleanser\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Cleanser\"\"}|{\"\"value\"\": \"\"moisturizer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Moisturizer\"\"}|{\"\"value\"\": \"\"serum\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Serum\"\"}|{\"\"value\"\": \"\"toner\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Toner\"\"}|{\"\"value\"\": \"\"sunscreen\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sunscreen\"\"}|{\"\"value\"\": \"\"mask\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Face Mask\"\"}|{\"\"value\"\": \"\"eye-cream\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Eye Cream\"\"}|{\"\"value\"\": \"\"exfoliator\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Exfoliator\"\"}|{\"\"value\"\": \"\"acne\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Acne Treatment\"\"}|{\"\"value\"\": \"\"anti-aging\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Anti-Aging\"\"}|{\"\"value\"\": \"\"set\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Set/Kit\"\"}\",,,,,,,,,,,,1,,
  sport,Sport,,single_select,\"{\"\"value\"\": \"\"running\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Running\"\"}|{\"\"value\"\": \"\"cycling\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Cycling\"\"}|{\"\"value\"\": \"\"swimming\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Swimming\"\"}|{\"\"value\"\": \"\"basketball\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Basketball\"\"}|{\"\"value\"\": \"\"soccer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Soccer\"\"}|{\"\"value\"\": \"\"tennis\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Tennis\"\"}|{\"\"value\"\": \"\"golf\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Golf\"\"}|{\"\"value\"\": \"\"fitness\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Fitness\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
  sport_type,Sport,,single_select,\"{\"\"value\"\": \"\"football\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Football\"\"}|{\"\"value\"\": \"\"basketball\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Basketball\"\"}|{\"\"value\"\": \"\"tennis\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Tennis\"\"}|{\"\"value\"\": \"\"golf\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Golf\"\"}|{\"\"value\"\": \"\"swimming\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Swimming\"\"}|{\"\"value\"\": \"\"cycling\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Cycling\"\"}|{\"\"value\"\": \"\"running\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Running\"\"}|{\"\"value\"\": \"\"yoga\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Yoga\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
@@ -198,10 +200,11 @@
  voltage,Voltage,,single_select,\"{\"\"value\"\": \"\"220v\"\", \"\"label_en\"\": \"\"220 V\"\"}|{\"\"value\"\": \"\"110v\"\", \"\"label_en\"\": \"\"110 V\"\"}|{\"\"value\"\": \"\"380v_three_phase\"\", \"\"label_en\"\": \"\"380 V three-phase\"\"}\",,,,,,,,,,,,0,,
  warranty,Warranty,,boolean,,,,,,,,,,,,,2,,
  water_type,Water Type,,single_select,\"{\"\"value\"\": \"\"freshwater\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Freshwater\"\"}|{\"\"value\"\": \"\"saltwater\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Saltwater\"\"}|{\"\"value\"\": \"\"brackish\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Brackish\"\"}\",,,,,,,,,,,,1,,
  weight_capacity,Weight Capacity,,single_select,\"{\"\"value\"\": \"\"100kg\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Up to 100 kg\"\"}|{\"\"value\"\": \"\"150kg\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Up to 150 kg\"\"}|{\"\"value\"\": \"\"200kg\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Up to 200 kg\"\"}|{\"\"value\"\": \"\"200plus\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"200+ kg\"\"}\",,,,,,,,,Maximum user weight supported,,,1,,
  womens_clothing_type,Clothing Type,,single_select,\"{\"\"value\"\": \"\"dress\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Dress\"\"}|{\"\"value\"\": \"\"top\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Top\"\"}|{\"\"value\"\": \"\"blouse\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Blouse\"\"}|{\"\"value\"\": \"\"pants\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Pants\"\"}|{\"\"value\"\": \"\"skirt\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Skirt\"\"}|{\"\"value\"\": \"\"jacket\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jacket\"\"}|{\"\"value\"\": \"\"sweater\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sweater\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
+ womens_size,Size,,single_select,\"{\"\"value\"\": \"\"xs\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XS\"\"}|{\"\"value\"\": \"\"s\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"S\"\"}|{\"\"value\"\": \"\"m\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"M\"\"}|{\"\"value\"\": \"\"l\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"L\"\"}|{\"\"value\"\": \"\"xl\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XL\"\"}|{\"\"value\"\": \"\"xxl\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XXL\"\"}|{\"\"value\"\": \"\"plus-size\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Plus Size\"\"}\",,,,,,,,,,,,1,,
  year,Year,,number,,,,,,,,,,,,,1,,
  year_built,Year Built,,number,,,,,,,,,,Year the house was constructed,,,1,,
  zoning,Zoning / Land Use,,single_select,\"{\"\"value\"\": \"\"residential\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Residential\"\"}|{\"\"value\"\": \"\"commercial\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Commercial\"\"}|{\"\"value\"\": \"\"agricultural\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Agricultural\"\"}|{\"\"value\"\": \"\"industrial\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Industrial\"\"}|{\"\"value\"\": \"\"mixed-use\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mixed Use\"\"}|{\"\"value\"\": \"\"recreational\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Recreational\"\"}\",,,,,,,,,What is the land zoned for?,,,1,,
  ",
--- further error 1 ---
Error: expect(received).toEqual(expected) // deep equality

- Expected  - 0
+ Received  + 3

@@ -125,10 +125,11 @@
  make-cars,Make,,single_select,\"{\"\"value\"\": \"\"acura\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Acura\"\"}|{\"\"value\"\": \"\"alfa_romeo\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Alfa Romeo\"\"}|{\"\"value\"\": \"\"aston_martin\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Aston Martin\"\"}|{\"\"value\"\": \"\"audi\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Audi\"\"}|{\"\"value\"\": \"\"baic\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"BAIC\"\"}|{\"\"value\"\": \"\"bajaj\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Bajaj\"\"}|{\"\"value\"\": \"\"bentley\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Bentley\"\"}|{\"\"value\"\": \"\"bmw\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"BMW\"\"}|{\"\"value\"\": \"\"brilliance\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Brilliance\"\"}|{\"\"value\"\": \"\"bugatti\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Bugatti\"\"}|{\"\"value\"\": \"\"buick\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Buick\"\"}|{\"\"value\"\": \"\"byd\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"BYD\"\"}|{\"\"value\"\": \"\"cadillac\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Cadillac\"\"}|{\"\"value\"\": \"\"changan\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Changan\"\"}|{\"\"value\"\": \"\"chery\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Chery\"\"}|{\"\"value\"\": \"\"chevrolet\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Chevrolet\"\"}|{\"\"value\"\": \"\"chrysler\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Chrysler\"\"}|{\"\"value\"\": \"\"citroen\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Citroën\"\"}|{\"\"value\"\": \"\"dacia\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Dacia\"\"}|{\"\"value\"\": \"\"daewoo\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Daewoo\"\"}|{\"\"value\"\": \"\"daihatsu\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Daihatsu\"\"}|{\"\"value\"\": \"\"datsun\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Datsun\"\"}|{\"\"value\"\": \"\"dodge\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Dodge\"\"}|{\"\"value\"\": \"\"dongfeng\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Dongfeng\"\"}|{\"\"value\"\": \"\"faw\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"FAW\"\"}|{\"\"value\"\": \"\"ferrari\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Ferrari\"\"}|{\"\"value\"\": \"\"fiat\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Fiat\"\"}|{\"\"value\"\": \"\"force_motors\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Force Motors\"\"}|{\"\"value\"\": \"\"ford\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Ford\"\"}|{\"\"value\"\": \"\"foton\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Foton\"\"}|{\"\"value\"\": \"\"gac\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"GAC\"\"}|{\"\"value\"\": \"\"geely\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Geely\"\"}|{\"\"value\"\": \"\"genesis\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Genesis\"\"}|{\"\"value\"\": \"\"gmc\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"GMC\"\"}|{\"\"value\"\": \"\"great_wall\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Great Wall\"\"}|{\"\"value\"\": \"\"haval\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Haval\"\"}|{\"\"value\"\": \"\"higer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Higer\"\"}|{\"\"value\"\": \"\"hillman\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hillman\"\"}|{\"\"value\"\": \"\"hino\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hino\"\"}|{\"\"value\"\": \"\"holden\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Holden\"\"}|{\"\"value\"\": \"\"honda\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Honda\"\"}|{\"\"value\"\": \"\"hongqi\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hongqi\"\"}|{\"\"value\"\": \"\"hummer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hummer\"\"}|{\"\"value\"\": \"\"hyundai\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Hyundai\"\"}|{\"\"value\"\": \"\"innoson\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Innoson\"\"}|{\"\"value\"\": \"\"infiniti\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Infiniti\"\"}|{\"\"value\"\": \"\"isuzu\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Isuzu\"\"}|{\"\"value\"\": \"\"iveco\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Iveco\"\"}|{\"\"value\"\": \"\"jac\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"JAC\"\"}|{\"\"value\"\": \"\"jaguar\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jaguar\"\"}|{\"\"value\"\": \"\"jeep\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jeep\"\"}|{\"\"value\"\": \"\"jmc\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"JMC\"\"}|{\"\"value\"\": \"\"kia\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Kia\"\"}|{\"\"value\"\": \"\"king_long\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"King Long\"\"}|{\"\"value\"\": \"\"koenigsegg\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Koenigsegg\"\"}|{\"\"value\"\": \"\"lada\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lada\"\"}|{\"\"value\"\": \"\"lamborghini\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lamborghini\"\"}|{\"\"value\"\": \"\"lancia\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lancia\"\"}|{\"\"value\"\": \"\"land_rover\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Land Rover\"\"}|{\"\"value\"\": \"\"lexus\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lexus\"\"}|{\"\"value\"\": \"\"lifan\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lifan\"\"}|{\"\"value\"\": \"\"lincoln\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lincoln\"\"}|{\"\"value\"\": \"\"lotus\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lotus\"\"}|{\"\"value\"\": \"\"mahindra\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mahindra\"\"}|{\"\"value\"\": \"\"man\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"MAN\"\"}|{\"\"value\"\": \"\"maruti_suzuki\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Maruti Suzuki\"\"}|{\"\"value\"\": \"\"maserati\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Maserati\"\"}|{\"\"value\"\": \"\"mazda\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mazda\"\"}|{\"\"value\"\": \"\"mclaren\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"McLaren\"\"}|{\"\"value\"\": \"\"mercedes_benz\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mercedes-Benz\"\"}|{\"\"value\"\": \"\"mercury\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mercury\"\"}|{\"\"value\"\": \"\"mg\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"MG\"\"}|{\"\"value\"\": \"\"mini\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mini\"\"}|{\"\"value\"\": \"\"mitsubishi\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mitsubishi\"\"}|{\"\"value\"\": \"\"morris\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Morris\"\"}|{\"\"value\"\": \"\"nissan\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Nissan\"\"}|{\"\"value\"\": \"\"oldsmobile\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Oldsmobile\"\"}|{\"\"value\"\": \"\"opel\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Opel\"\"}|{\"\"value\"\": \"\"peugeot\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Peugeot\"\"}|{\"\"value\"\": \"\"plymouth\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Plymouth\"\"}|{\"\"value\"\": \"\"pontiac\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Pontiac\"\"}|{\"\"value\"\": \"\"porsche\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Porsche\"\"}|{\"\"value\"\": \"\"proton\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Proton\"\"}|{\"\"value\"\": \"\"ram\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Ram\"\"}|{\"\"value\"\": \"\"renault\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Renault\"\"}|{\"\"value\"\": \"\"rolls_royce\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Rolls-Royce\"\"}|{\"\"value\"\": \"\"rover\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Rover\"\"}|{\"\"value\"\": \"\"saab\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Saab\"\"}|{\"\"value\"\": \"\"samsung\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Samsung\"\"}|{\"\"value\"\": \"\"scion\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Scion\"\"}|{\"\"value\"\": \"\"seat\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Seat\"\"}|{\"\"value\"\": \"\"sinotruk\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sinotruk\"\"}|{\"\"value\"\": \"\"skoda\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Skoda\"\"}|{\"\"value\"\": \"\"smart\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Smart\"\"}|{\"\"value\"\": \"\"ssangyong\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"SsangYong\"\"}|{\"\"value\"\": \"\"subaru\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Subaru\"\"}|{\"\"value\"\": \"\"suzuki\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Suzuki\"\"}|{\"\"value\"\": \"\"tata\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Tata\"\"}|{\"\"value\"\": \"\"tesla\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Tesla\"\"}|{\"\"value\"\": \"\"toyota\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Toyota\"\"}|{\"\"value\"\": \"\"uaz\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"UAZ\"\"}|{\"\"value\"\": \"\"vauxhall\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Vauxhall\"\"}|{\"\"value\"\": \"\"volkswagen\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Volkswagen\"\"}|{\"\"value\"\": \"\"volvo\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Volvo\"\"}|{\"\"value\"\": \"\"wuling\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Wuling\"\"}|{\"\"value\"\": \"\"yutong\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Yutong\"\"}|{\"\"value\"\": \"\"zhongtong\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Zhongtong\"\"}|{\"\"value\"\": \"\"zotye\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Zotye\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,Select your vehicle manufacturer,,,1,,
  make-vehicles,Make,,single_select,\"{\"\"value\"\": \"\"toyota\"\", \"\"label_en\"\": \"\"Toyota\"\"}|{\"\"value\"\": \"\"honda\"\", \"\"label_en\"\": \"\"Honda\"\"}|{\"\"value\"\": \"\"ford\"\", \"\"label_en\"\": \"\"Ford\"\"}|{\"\"value\"\": \"\"chevrolet\"\", \"\"label_en\"\": \"\"Chevrolet\"\"}|{\"\"value\"\": \"\"bmw\"\", \"\"label_en\"\": \"\"BMW\"\"}|{\"\"value\"\": \"\"mercedes\"\", \"\"label_en\"\": \"\"Mercedes-Benz\"\"}|{\"\"value\"\": \"\"audi\"\", \"\"label_en\"\": \"\"Audi\"\"}|{\"\"value\"\": \"\"volkswagen\"\", \"\"label_en\"\": \"\"Volkswagen\"\"}|{\"\"value\"\": \"\"nissan\"\", \"\"label_en\"\": \"\"Nissan\"\"}|{\"\"value\"\": \"\"hyundai\"\", \"\"label_en\"\": \"\"Hyundai\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
  makeup_type,Product Type,,single_select,\"{\"\"value\"\": \"\"foundation\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Foundation\"\"}|{\"\"value\"\": \"\"concealer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Concealer\"\"}|{\"\"value\"\": \"\"powder\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Powder\"\"}|{\"\"value\"\": \"\"blush\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Blush\"\"}|{\"\"value\"\": \"\"bronzer\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Bronzer\"\"}|{\"\"value\"\": \"\"highlighter\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Highlighter\"\"}|{\"\"value\"\": \"\"lips\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Lipstick/Lip Gloss\"\"}|{\"\"value\"\": \"\"mascara\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Mascara\"\"}|{\"\"value\"\": \"\"eyeliner\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Eyeliner\"\"}|{\"\"value\"\": \"\"eyeshadow\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Eyeshadow\"\"}|{\"\"value\"\": \"\"brows\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Brow Products\"\"}|{\"\"value\"\": \"\"tools\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Makeup Tools\"\"}|{\"\"value\"\": \"\"set\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Set/Palette\"\"}\",,,,,,,,,,,,1,,
  material,Material,,text,,,,,,,,,,,,,1,,
  mens_clothing_type,Clothing Type,,single_select,\"{\"\"value\"\": \"\"shirt\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Shirt\"\"}|{\"\"value\"\": \"\"t-shirt\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"T-Shirt\"\"}|{\"\"value\"\": \"\"pants\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Pants\"\"}|{\"\"value\"\": \"\"jeans\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jeans\"\"}|{\"\"value\"\": \"\"jacket\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Jacket\"\"}|{\"\"value\"\": \"\"suit\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Suit\"\"}|{\"\"value\"\": \"\"sweater\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Sweater\"\"}|{\"\"value\"\": \"\"shorts\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Shorts\"\"}|{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,,,,1,,
+ mens_size,Size,,single_select,\"{\"\"value\"\": \"\"xs\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XS\"\"}|{\"\"value\"\": \"\"s\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"S\"\"}|{\"\"value\"\": \"\"m\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"M\"\"}|{\"\"value\"\": \"\"l\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"L\"\"}|{\"\"value\"\": \"\"xl\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XL\"\"}|{\"\"value\"\": \"\"xxl\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XXL\"\"}|{\"\"value\"\": \"\"xxxl\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"XXXL\"\"}\",,,,,,,,,,,,1,,
  mileage_km,Mileage (km),,number,,,,,,,,,,,,,1,,
  mileage_unit,Mileage Unit,,single_select,\"{\"\"value\"\": \"\"km\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Kilometers (km)\"\"}|{\"\"value\"\": \"\"miles\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Miles (mi)\"\"}\",,,,,,,,,Auto-selected based on your location,,,1,,
  mileage_value,Mileage,,number,,,,,,,,,,Total distance traveled,,,1,,
  model-cars,Model,,single_select,\"{\"\"value\"\": \"\"other\"\", \"\"label_am\"\": null, \"\"label_en\"\": \"\"Other\"\"}\",,,,,,,,,Model will populate based on selected make,,,1,,
  model-vehicles,Model,,text,,,,,,,,,,,,,1,,
@@ -174,10 +175,11 @@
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
            - paragraph [ref=e266]: "Content names approved: 102 of 361."
            - paragraph [ref=e267]: Machine translations of content names are provisional — approve them before they ship.
            - generic [ref=e268]:
              - generic [ref=e269]:
                - button "AI-fill untranslated among filtered (1)" [ref=e271] [cursor=pointer]
```

## Errors outside any test (INC-589)

None: no results file lists one and no log's summary names one (19 of 19 results files read, 19 of 19 logs read).

## Server errors — census (DEC-083, non-gating)

Logs read: smoke, email, webkit, shard 1, shard 2, shard 3, shard 4, shard 5, shard 6, shard 7, shard 8, shard 9, shard 10, shard 11, shard 12, shard 13, shard 14, shard 15, shard 16 · unavailable: none

82 line(s), 32 message(s): 5 off the allowlist, 27 allowlisted.

| Message | Count | Sources |
| --- | --- | --- |
| `screening-start screening job [account id] rules refused transport` | 8 | shard 9, shard 12 |
| `screening-start screening job [account id] second refused transport` | 6 | shard 6, shard 8 |
| `categories badHeader` (quiet) | 4 | shard 5, shard 13 |
| `categories wrongFile` (quiet) | 4 | shard 5, shard 13 |
| `definitions badHeader` (quiet) | 4 | shard 1, shard 5 |
| `definitions wrongFile` (quiet) | 4 | shard 1, shard 5 |
| `screening-start screening job [account id] first refused transport` | 4 | shard 6, shard 9 |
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

- Count: 8 · Sources: shard 9, shard 12
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): FSL-2 an ad marked sold frees its slot: the same publish then goes to screening ×2 · FSL-3 the Resume button: refused with the no-free-slot words while the slot is t ×2 · PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · PR-25 a successful publish stamps the seller's statement (bundle 4 step 19) ×2 · PR-3 a complete draft publishes to screening and never to active ×2 · PR-47 the photo storage takes nothing from a seller's own client; only the serve ×2

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] rules refused transport
```

### screening-start screening job [account id] second refused transport

- Count: 6 · Sources: shard 6, shard 8
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-18 edit_my_listing and renew_listing refuse without the certification and rec ×2 · LGC-1 the review step shows the statement as a link with one tick, Publish is cl ×2 · AT-6 merge: links move to the survivor and the sources disappear ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] second refused transport
```

### screening-start screening job [account id] first refused transport

- Count: 4 · Sources: shard 6, shard 9
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): PR-23 an ad has no end unless the seller sets a date or the category holds a lim ×2 · ASP-1 the page opens from the menu's Catalog group; two names are added after th ×1 · LG-16 publish_listing refuses without the exact certified set and records the ce ×1 · LG-17 an owed acceptance refuses a certified publish until it is accepted ×1 · LG-21 the statement is certified once per ad: edits, renewals and photos ask aga ×1 · LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1

```text
[WebServer] [req [account id]] [ssr-error] screening-start screening job [account id] first refused transport
```

### catalog_find_refresh: insert or update on table <q> violates foreign key constraint <q>

- Count: 1 · Sources: shard 13
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): AWH-1 an away seller's ad leaves the feed and the seller's page, and its own lin ×1 · AWH-2 the ad is back in the feed and on the seller's page when Away is switched  ×1

```text
[WebServer] [req [account id]] [ssr-error] /api/admin/categories/import catalog_find_refresh: insert or update on table "catalog_find_marks" violates foreign key constraint "catalog_find_marks_category_id_fkey"
```

### screening-start screening job [account id] apply refused transport

- Count: 1 · Sources: shard 6
- Tests that finished next in the same log (the one running when the line was written is among them; INC-398): LG-22 the sold ad's shown days are the legal setting: the public read follows so ×1 · LG-25 an owed acceptance refuses edit_my_listing until it is accepted; nothing i ×1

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
| smoke | 2026-12-31T07:01:54.551Z | 5.7 min |
| email | 2026-12-31T07:01:28.744Z | 0.3 min |
| webkit | 2026-12-31T07:06:03.262Z | 13.8 min |
| shard 1 | 2026-12-31T07:04:59.446Z | 11.7 min |
| shard 2 | 2026-12-31T07:06:58.958Z | 10.8 min |
| shard 3 | 2026-12-31T07:07:35.750Z | 10.6 min |
| shard 4 | 2026-12-31T07:06:02.986Z | 11.5 min |
| shard 5 | 2026-12-31T07:06:44.446Z | 10.4 min |
| shard 6 | 2026-12-31T07:04:06.870Z | 11.2 min |
| shard 7 | 2026-12-31T07:02:10.691Z | 10.8 min |
| shard 8 | 2026-12-31T07:05:21.031Z | 9.0 min |
| shard 9 | 2026-12-31T07:06:22.758Z | 8.8 min |
| shard 10 | 2026-12-31T07:05:17.595Z | 10.3 min |
| shard 11 | 2026-12-31T07:05:25.834Z | 8.9 min |
| shard 12 | 2026-12-31T07:03:50.582Z | 9.7 min |
| shard 13 | 2026-12-31T07:06:47.498Z | 11.6 min |
| shard 14 | 2026-12-31T07:02:28.277Z | 12.0 min |
| shard 15 | 2026-12-31T07:05:49.505Z | 11.1 min |
| shard 16 | 2026-12-31T07:05:29.958Z | 10.3 min |

| Spec file | Tests | Summed duration | Ran in |
| --- | --- | --- | --- |
| `failure-crawl-admin-catalog.spec.ts` | 20 | 10.2 min | shard 1 |
| `failure-crawl-admin-people.spec.ts` | 30 | 10.2 min | shard 3 |
| `shell.spec.ts` | 234 | 9.8 min | shard 2 |
| `failure-crawl-member-listings.spec.ts` | 18 | 9.3 min | shard 4 |
| `admin-listings.spec.ts` | 82 | 8.0 min | webkit, shard 14 |
| `import-security.spec.ts` | 36 | 7.3 min | shard 5 |
| `admin-attributes-library.spec.ts` | 42 | 7.2 min | shard 6 |
| `admin-services.spec.ts` | 48 | 6.7 min | smoke, shard 16 |
| `admin-translations-console.spec.ts` | 50 | 6.7 min | smoke, shard 11 |
| `admin-screening.spec.ts` | 64 | 6.7 min | webkit, shard 7 |
| `auth-signout.spec.ts` | 48 | 6.1 min | webkit, shard 9 |
| `dialogs.spec.ts` | 36 | 6.1 min | webkit, shard 3 |
| `admin-locations.spec.ts` | 46 | 6.0 min | shard 15 |
| `admin-categories-lifecycle.spec.ts` | 52 | 5.9 min | shard 13 |
| `admin-categories-console.spec.ts` | 36 | 5.9 min | shard 15 |
| `admin-roles.spec.ts` | 32 | 5.9 min | shard 8 |
| `post-wizard-bundle2.spec.ts` | 70 | 5.8 min | shard 12 |
| `failure-crawl-admin-system-site.spec.ts` | 12 | 5.7 min | shard 13 |
| `post-wizard-place.spec.ts` | 40 | 5.6 min | shard 14 |
| `mfa-stepup.spec.ts` | 28 | 5.6 min | webkit, shard 14 |
| `post-wizard-specs.spec.ts` | 82 | 5.2 min | shard 16 |
| `feed-screens.spec.ts` | 42 | 5.0 min | webkit, shard 8 |
| `ad-page.spec.ts` | 104 | 4.9 min | webkit, shard 9 |
| `admin-attributes-links.spec.ts` | 34 | 4.7 min | shard 10 |
| `photo-pipeline.spec.ts` | 74 | 4.7 min | webkit, shard 12 |
| `failure-crawl-public.spec.ts` | 38 | 4.6 min | shard 10 |
| `admin-users.spec.ts` | 28 | 4.4 min | shard 1 |
| `admin-translations-governance.spec.ts` | 36 | 4.4 min | smoke, shard 14 |
| `failure-crawl-admin-legal.spec.ts` | 6 | 4.4 min | shard 6 |
| `post-wizard-pricing.spec.ts` | 52 | 4.2 min | shard 7 |
| `post-wizard-category.spec.ts` | 54 | 4.1 min | webkit, shard 5 |
| `failure-crawl-admin-system-records.spec.ts` | 12 | 4.1 min | shard 12 |
| `failure-crawl-admin-system-controls.spec.ts` | 10 | 4.1 min | shard 2 |
| `admin-attributes-editor.spec.ts` | 38 | 4.0 min | shard 4 |
| `failure-crawl-member-public.spec.ts` | 20 | 3.9 min | shard 13 |
| `viewing-place.spec.ts` | 22 | 3.9 min | shard 10 |
| `post-wizard-where.spec.ts` | 32 | 3.9 min | shard 3 |
| `one-line-slots-admin.spec.ts` | 26 | 3.9 min | shard 7 |
| `admin-monetisation.spec.ts` | 34 | 3.8 min | smoke, shard 16 |
| `legal-admin.spec.ts` | 48 | 3.7 min | shard 7 |
| `failure-crawl-admin-content.spec.ts` | 8 | 3.6 min | shard 5 |
| `sage-bands.spec.ts` | 76 | 3.6 min | shard 15 |
| `failure-crawl-member-account.spec.ts` | 24 | 3.3 min | shard 4 |
| `my-listings-ad.spec.ts` | 38 | 3.2 min | shard 8 |
| `choice-lists.spec.ts` | 96 | 3.1 min | shard 11 |
| `admin-audit.spec.ts` | 18 | 3.1 min | shard 13 |
| `sage-ad-page.spec.ts` | 34 | 2.9 min | webkit, shard 15 |
| `admin-guides.spec.ts` | 28 | 2.8 min | shard 11 |
| `posting-routes.spec.ts` | 80 | 2.8 min | shard 9 |
| `post-wizard-resets.spec.ts` | 34 | 2.8 min | shard 6 |
| `admin-attributes-safety.spec.ts` | 18 | 2.7 min | shard 10 |
| `legal-certify.spec.ts` | 50 | 2.6 min | shard 6 |
| `admin-translations-data.spec.ts` | 10 | 2.5 min | shard 15 |
| `admin-countries.spec.ts` | 20 | 2.5 min | smoke, shard 12 |
| `search-rules.spec.ts` | 14 | 2.5 min | shard 9 |
| `exchange-rates.spec.ts` | 10 | 2.5 min | shard 16 |
| `admin-attributes-import.spec.ts` | 44 | 2.3 min | shard 1 |
| `admin-shell.spec.ts` | 12 | 2.1 min | shard 11 |
| `find-bar.spec.ts` | 14 | 1.8 min | shard 5 |
| `admin-categories-home.spec.ts` | 10 | 1.8 min | shard 2 |
| `admin-categories-images.spec.ts` | 6 | 1.7 min | smoke, webkit, shard 14 |
| `sage-tiers.spec.ts` | 52 | 1.6 min | webkit, shard 8 |
| `phone-frame.spec.ts` | 30 | 1.5 min | shard 4 |
| `my-listings-promote.spec.ts` | 10 | 1.5 min | shard 6 |
| `saved-searches.spec.ts` | 32 | 1.3 min | shard 8 |
| `posting-routes-catalog.spec.ts` | 32 | 1.2 min | shard 16 |
| `my-listings-page.spec.ts` | 24 | 1.2 min | webkit, shard 12 |
| `post-wizard-market.spec.ts` | 4 | 1.2 min | shard 13 |
| `sage-cards.spec.ts` | 40 | 1.2 min | webkit, shard 7 |
| `name-check-queue.spec.ts` | 8 | 1.1 min | smoke, shard 6 |
| `press.spec.ts` | 22 | 1.1 min | shard 10 |
| `search.spec.ts` | 44 | 1.1 min | webkit, shard 2 |
| `admin-screening-reject.spec.ts` | 10 | 1.1 min | shard 14 |
| `locations-tree.spec.ts` | 8 | 1.1 min | shard 9 |
| `screening-pipeline.spec.ts` | 46 | 1.0 min | smoke, shard 3 |
| `house-style.spec.ts` | 18 | 1.0 min | shard 1 |
| `user-guides.spec.ts` | 20 | 1.0 min | shard 3 |
| `staff-gate.spec.ts` | 6 | 0.9 min | shard 13 |
| `settings.spec.ts` | 16 | 0.9 min | shard 15 |
| `find.spec.ts` | 32 | 0.9 min | shard 7 |
| `my-listings-screening.spec.ts` | 14 | 0.9 min | shard 5 |
| `permissions-move.spec.ts` | 6 | 0.8 min | shard 5 |
| `i18n-sign-in-language.spec.ts` | 12 | 0.8 min | shard 4 |
| `legal-doors.spec.ts` | 34 | 0.8 min | smoke, shard 1 |
| `sage-shell.spec.ts` | 80 | 0.8 min | shard 11 |
| `my-listings-levels.spec.ts` | 28 | 0.7 min | shard 12 |
| `post-wizard-removed.spec.ts` | 4 | 0.7 min | shard 9 |
| `app-worker.spec.ts` | 16 | 0.6 min | webkit, shard 16 |
| `breadcrumbs.spec.ts` | 8 | 0.6 min | shard 14 |
| `ad-page-doors.spec.ts` | 30 | 0.6 min | shard 1 |
| `i18n-bundle.spec.ts` | 6 | 0.6 min | smoke, shard 9 |
| `layout.spec.ts` | 18 | 0.6 min | webkit, shard 5 |
| `messages-seller-tools.spec.ts` | 26 | 0.6 min | shard 13 |
| `supabase-door.spec.ts` | 12 | 0.5 min | shard 2 |
| `admin-listings-detail.spec.ts` | 4 | 0.5 min | shard 5 |
| `one-line-slots.spec.ts` | 10 | 0.5 min | shard 13 |
| `my-listings-doors.spec.ts` | 36 | 0.5 min | shard 8 |
| `post-wizard-finder.spec.ts` | 8 | 0.5 min | shard 16 |
| `post-wizard-session.spec.ts` | 4 | 0.5 min | shard 4 |
| `auth-caller-gates.spec.ts` | 8 | 0.4 min | shard 6 |
| `screening-readings.spec.ts` | 18 | 0.4 min | shard 16 |
| `post-wizard-details.spec.ts` | 8 | 0.4 min | shard 3 |
| `legal-accept.spec.ts` | 12 | 0.4 min | shard 2 |
| `submenu.spec.ts` | 14 | 0.4 min | smoke, shard 14 |
| `messages-safety.spec.ts` | 20 | 0.4 min | shard 6 |
| `primitives-law.spec.ts` | 24 | 0.4 min | shard 10 |
| `i18n-coverage.spec.ts` | 14 | 0.4 min | shard 11 |
| `security-headers.spec.ts` | 6 | 0.4 min | shard 7 |
| `admin-errors.spec.ts` | 4 | 0.4 min | shard 15 |
| `legal-pages.spec.ts` | 14 | 0.4 min | shard 9 |
| `shell-bands.spec.ts` | 16 | 0.4 min | smoke, shard 10 |
| `screening-judge.spec.ts` | 24 | 0.4 min | shard 10 |
| `page-head.spec.ts` | 4 | 0.3 min | shard 16 |
| `messages-deny.spec.ts` | 26 | 0.3 min | shard 11 |
| `posting-routes-dials.spec.ts` | 14 | 0.3 min | shard 8 |
| `auth-reset.spec.ts` | 7 | 0.3 min | shard 5 |
| `notifications-core.spec.ts` | 20 | 0.3 min | shard 11 |
| `menu-rows.spec.ts` | 6 | 0.3 min | smoke, shard 9 |
| `messages-judge.spec.ts` | 12 | 0.3 min | shard 13 |
| `rbac.spec.ts` | 6 | 0.3 min | shard 7 |
| `feed-route.spec.ts` | 22 | 0.3 min | shard 14 |
| `shops-deny.spec.ts` | 8 | 0.3 min | shard 1 |
| `legal-history.spec.ts` | 6 | 0.3 min | shard 15 |
| `staff-inbox.spec.ts` | 12 | 0.3 min | shard 8 |
| `notice-control.spec.ts` | 14 | 0.3 min | shard 4 |
| `screening-words.spec.ts` | 8 | 0.3 min | shard 15 |
| `screening-test-sets.spec.ts` | 6 | 0.3 min | shard 12 |
| `post-wizard-units.spec.ts` | 4 | 0.2 min | shard 12 |
| `category-nav.spec.ts` | 10 | 0.2 min | shard 6 |
| `auth-signup.spec.ts` | 6 | 0.2 min | email |
| `a11y.spec.ts` | 4 | 0.2 min | smoke |
| `overlays.spec.ts` | 8 | 0.2 min | shard 7 |
| `feed-index.spec.ts` | 30 | 0.2 min | shard 3 |
| `auth-signin-errors.spec.ts` | 6 | 0.2 min | shard 3 |
| `ad-translation-counts.spec.ts` | 14 | 0.2 min | smoke, shard 14 |
| `post-wizard-recent.spec.ts` | 2 | 0.2 min | shard 4 |
| `shops.spec.ts` | 6 | 0.2 min | shard 15 |
| `account-saved.spec.ts` | 4 | 0.2 min | shard 9 |
| `help-page.spec.ts` | 8 | 0.2 min | shard 2 |
| `staff-read-conversations.spec.ts` | 8 | 0.2 min | shard 3 |
| `ad-translation-jobs.spec.ts` | 16 | 0.2 min | smoke, shard 4 |
| `submenu-look.spec.ts` | 12 | 0.2 min | smoke, shard 16 |
| `dark-cards.spec.ts` | 4 | 0.2 min | shard 13 |
| `category-image-routes.spec.ts` | 12 | 0.2 min | shard 4 |
| `posting-routes-identity.spec.ts` | 4 | 0.1 min | shard 10 |
| `door-refusals.spec.ts` | 14 | 0.1 min | shard 11 |
| `admin-ai-calls.spec.ts` | 2 | 0.1 min | shard 2 |
| `smoke-auth-i18n.spec.ts` | 2 | 0.1 min | shard 8 |
| `admin-ai-providers.spec.ts` | 12 | 0.1 min | shard 12 |
| `desk-writer.spec.ts` | 8 | 0.1 min | shard 2 |
| `shell-table-law.spec.ts` | 2 | 0.1 min | shard 8 |
| `site-channels.spec.ts` | 4 | 0.1 min | shard 14 |
| `mail-sender.spec.ts` | 10 | 0.1 min | shard 6 |
| `on-demand-failure.spec.ts` | 2 | 0.1 min | shard 5 |
| `feed-bench-path.spec.ts` | 2 | 0.1 min | shard 7 |
| `seller-profile.spec.ts` | 6 | 0.1 min | shard 1 |
| `seller-name-hidden.spec.ts` | 2 | 0.1 min | shard 7 |
| `overlay-shift.spec.ts` | 6 | 0.1 min | shard 4 |
| `locale-format.spec.ts` | 2 | 0.1 min | shard 6 |
| `auth-callback.spec.ts` | 4 | 0.1 min | shard 11 |
| `error-reports.spec.ts` | 4 | 0.1 min | shard 16 |
| `screening-photos.spec.ts` | 8 | 0.1 min | shard 10 |
| `submenu-touch.spec.ts` | 8 | 0.1 min | smoke, shard 12 |
| `i18n-layers.spec.ts` | 6 | 0.1 min | shard 9 |
| `records-hold.spec.ts` | 2 | 0.1 min | shard 12 |
| `ad-page-layout.spec.ts` | 2 | 0.1 min | shard 1 |
| `offline.spec.ts` | 2 | 0.1 min | shard 10 |
| `rail-first-paint.spec.ts` | 4 | 0.0 min | shard 13 |
| `auth-google.spec.ts` | 2 | 0.0 min | shard 5 |
| `fonts.spec.ts` | 2 | 0.0 min | shard 1 |
| `telegram-deny.spec.ts` | 4 | 0.0 min | shard 11 |
| `telegram-link.spec.ts` | 4 | 0.0 min | shard 8 |
| `geo.spec.ts` | 10 | 0.0 min | shard 2 |
| `public-readers.spec.ts` | 8 | 0.0 min | shard 15 |
| `ad-page-routes.spec.ts` | 4 | 0.0 min | shard 3 |

15 slowest tests:

| Test | Project | Duration |
| --- | --- | --- |
| `failure-crawl-member-listings.spec.ts` › FCR-41 /my-listings/$listingId as member: loads clean and says every failed read | mobile-360 | 297.4 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-74 /admin/legal as staff: loads clean and says every failed read | mobile-360 | 130.6 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-56 /admin/places as staff: loads clean and says every failed read | mobile-360 | 117.5 s |
| `failure-crawl-admin-people.spec.ts` › FCR-66 /admin/screening as staff: loads clean and says every failed read | mobile-360 | 106.8 s |
| `failure-crawl-admin-people.spec.ts` › FCR-61 /admin/users/$userId as staff: loads clean and says every failed read | mobile-360 | 88.7 s |
| `failure-crawl-admin-content.spec.ts` › FCR-70 /admin/ as staff: loads clean and says every failed read | mobile-360 | 86.2 s |
| `failure-crawl-admin-system-site.spec.ts` › FCR-77 /admin/translations as staff: loads clean and says every failed read | mobile-360 | 82.1 s |
| `failure-crawl-admin-legal.spec.ts` › FCR-76 /admin/legal/edit as staff: loads clean and says every failed read | mobile-360 | 76.6 s |
| `failure-crawl-admin-people.spec.ts` › FCR-65 /admin/audit as staff: loads clean and says every failed read | mobile-360 | 74.4 s |
| `failure-crawl-admin-people.spec.ts` › FCR-67 /admin/ai as staff: loads clean and says every failed read | mobile-360 | 73.9 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-112 /admin/search as staff: loads clean and says every failed read | mobile-360 | 73.8 s |
| `failure-crawl-admin-catalog.spec.ts` › FCR-51 /admin/attributes as staff: loads clean and says every failed read | mobile-360 | 69.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-42 /my-listings/$listingId/edit as member: loads clean and says every failed read | mobile-360 | 67.9 s |
| `mfa-stepup.spec.ts` › MF-1 enroll: QR + secret shown, a generated code activates the factor | webkit-390 | 67.9 s |
| `failure-crawl-member-listings.spec.ts` › FCR-44 /post/$listingId as member: loads clean and says every failed read | mobile-360 | 63.4 s |
