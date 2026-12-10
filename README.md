# Q370 final project: Real vs. AI images experiment

A jsPsych 7 web experiment. 2x2 within-subjects design:
- imageType: real vs. ai (24 images each, 48 total)
- viewingTime: 3 s vs. unlimited

Each person does two blocks of 24 images (12 real + 12 ai): one 3 s block and one unlimited block. There are also 4 practice trials with feedback.

## Files

| File | What it is |
|---|---|
| `index.html` | The page participants open. Loads jsPsych from the unpkg CDN. |
| `experiment.js` | All the experiment code and the image lists. |
| `style.css` | Layout and button sizes (made for phones). |
| `images/` | The 48 test images (`img_01.jpg` ... `img_48.jpg`), 4 practice images (`p_01.jpg` ... `p_04.jpg`) and the mask (all JPG except the mask). The file names are neutral, so the name does not say if an image is real or AI. |
| `stimulus_log.csv` | One row per image: neutral file name, real/AI, category, slot, and for AI images the generator, Synthbuster id and prompt, for real photos the photographer, link, license and Commons collection. |
| `contact_sheet.png` | All 48 test images and the 4 practice images in one picture, labeled with the neutral name and Real/AI. |
| `make_placeholders.py` | Old script that made placeholder images. Not needed anymore (only `images/mask.png` came from it). |
| `analysis.R` | Reads all CSVs in `data/`, combines them, runs ezANOVA and makes bar graphs. |
| `data/` | Put each participant's downloaded CSV here. It is empty until you collect data. |

## How the experiment works

Order of screens: consent ("I agree") -> participant ID/initials -> instructions -> loading images -> practice (4 trials, feedback) -> Part 1 instructions -> Part 1 -> break -> Part 2 instructions -> Part 2 -> thank-you screen with data.

Each trial: fixation cross (500 ms), then the image with two big buttons, **Real** and **AI**. On a laptop you can also press **F** = Real or **J** = AI.

- **3 s trials:** after 3000 ms the image is replaced by a gray noise mask. The buttons stay, so people can answer during the 3 s or after. RT is measured from when the image appears.
- **Unlimited trials:** the image stays until they answer. RT is measured from when the image appears.
- No feedback on test trials.

### Counterbalancing
Two orders, which also decide the image list:
- **Order A (list 1):** Part 1 = 3 s, Part 2 = unlimited. Images 1-12 of each type are in the 3 s block, 13-24 in the unlimited block.
- **Order B (list 2):** Part 1 = unlimited, Part 2 = 3 s. Images 13-24 of each type are in the 3 s block, 1-12 in the unlimited block.

To choose the order, add `?order=A` or `?order=B` to the link, e.g. `https://cameronyeee.github.io/q370-experiment/?order=A`. If there is no `?order=`, it is picked at random. Trial order inside each block is random.

So that each order gets about the same number of people, send half the participants the `?order=A` link and half the `?order=B` link.

## Data

At the end there is a **Download data** button (saves `q370_<subject>.csv`) and a box with the same CSV text you can copy, in case the download doesn't work on a phone.

The CSV only has the 48 test trials (no practice). Columns:

```
subject,imageType,viewingTime,RT,correct,block,filename,response,order,list
```

- First 6 columns match Goldstone's example data (`realai.txt`): imageType is `real`/`ai`, viewingTime is `3`/`unlimited`, correct is 1/0, block is 1/2 (which part it was shown in).
- Extra columns: `filename` (image file), `response` (what they answered: real/ai), `order` (A/B), `list` (1/2).
- RT is in milliseconds.

To analyze: put the participant CSVs in `data/`, open `analysis.R` in RStudio and run it. It prints ezANOVA for accuracy and for RT (correct trials only), a table of each subject's cell means, and saves `accuracy_graph.png` and `rt_graph.png`.

## The stimulus images

The final images are Cameron's picks from the candidate sets (one real option R0/R1/R2 and one AI option per slot). Each slot is a matched pair: the real photo and the AI image in a slot have the same subject and the same shape. Slots 01-12 are the list 1 set and slots 13-24 are the list 2 set, and each set has 4 people, 4 objects/indoor and 4 outdoor scenes. P1 and P2 are the 2 practice pairs, not used in the test.

- **Neutral file names:** the 48 test images are `img_01.jpg` ... `img_48.jpg` and the 4 practice images are `p_01.jpg` ... `p_04.jpg`. The 48 test images were put in slot order (slot 01 real, slot 01 AI, slot 02 real, ...), shuffled with seed 370 (Python `random.Random(370).shuffle`), and then numbered in that order. The 4 practice images were shuffled the same way with seed 370. So the number in the file name does not say if it is real or AI, and it is not the slot number. `stimulus_log.csv` says which slot each file is and if it is real or AI. In `experiment.js` the two lists (`realImages`, `aiImages`) are in slot order, so the first 12 of each list are still the list 1 set.
- **AI images (24 test + 2 practice):** all from the **Synthbuster** dataset (Bammey 2023). The AI images now come from several generators. Test images by generator: Midjourney v5: 12, Firefly: 7, SD 1.4: 2, SDXL: 1, DALL·E 2: 2. Practice AI images: Midjourney v5 (P2), SD 1.4 (P1). Each AI image was made from a text description (prompt) of a photo. The generator, Synthbuster id and prompt for each one are in `stimulus_log.csv`.
- **Real photos (24 test + 2 practice):** from **Wikimedia Commons** (CC BY, CC BY-SA or CC0). 18 of the 24 test photos, and both practice photos, are new picks (R1 or R2) that replace the old photo (R0). The other 6 test photos are the old ones. The photographer, link and license for each one are listed below and in `stimulus_log.csv`.
- **Processing:** every image was center-cropped to the same shape as its pair (3:2 landscape or 2:3 portrait), resized to 1024 px on the long side, saved as JPG (quality 85), and all metadata was removed. To make the images load faster on phones, every image was later resized again to 800 px on the long side (800×533 landscape or 533×800 portrait) with Lanczos resampling, saved as progressive JPG (quality 82), and metadata was stripped again. Real and AI images were processed identically, so each pair is still exactly the same size. The candidate images were processed the same way as the old ones (checked: same size, same JPG settings, no metadata). Nothing was filtered, watermarked or edited otherwise. The originals are in `/workspace/q370_stimuli_originals/`.

### To swap an image later
Find the file in `stimulus_log.csv` to see its slot and type. Put the new JPG in `images/` with the same neutral name, then fix its row in `stimulus_log.csv`. If a file moves between the real and AI lists in `experiment.js`, change the lists at the top (the code knows real vs. ai from which list the file is in, not from the name).

### Citations (for the paper)
- AI images: Bammey, Q. (2023). *Synthbuster: Towards detection of diffusion model generated images.* IEEE Open Journal of Signal Processing. https://doi.org/10.1109/OJSP.2023.3337714 . Dataset: https://zenodo.org/records/10066460 (CC BY-NC-SA 4.0).
- Dang-Nguyen, D.-T., Pasquini, C., Conotter, V., & Boato, G. (2015). *RAISE: A raw images dataset for digital image forensics.* ACM Multimedia Systems. (Synthbuster's prompts were written from RAISE-1k photos. The RAISE photos themselves were not used here.)
- Real photos: Wikimedia Commons. CC BY and CC BY-SA photos need the photographer credited, so put this credit list (or a link to `stimulus_log.csv`) in the paper's stimuli section or appendix.

AI images (from Synthbuster):

| File | Slot | Generator | Synthbuster id |
|---|---|---|---|
| img_01.jpg | 01 | Midjourney v5 | r0b591bc3t |
| img_35.jpg | 02 | Midjourney v5 | r1293f8ect |
| img_42.jpg | 03 | Firefly | r0c03e364t |
| img_48.jpg | 04 | Midjourney v5 | r1824034et |
| img_38.jpg | 05 | Midjourney v5 | r18d1abact |
| img_30.jpg | 06 | Firefly | r0c5e9567t |
| img_06.jpg | 07 | SD 1.4 | r18d866e1t |
| img_32.jpg | 08 | Midjourney v5 | r0a19cb85t |
| img_43.jpg | 09 | SD 1.4 | r0355b2d5t |
| img_03.jpg | 10 | Firefly | r177fb9f1t |
| img_22.jpg | 11 | Firefly | r14a51689t |
| img_29.jpg | 12 | DALL·E 2 | r12ed2816t |
| img_07.jpg | 13 | Firefly | r06a52b7bt |
| img_13.jpg | 14 | Midjourney v5 | r0bdc7894t |
| img_16.jpg | 15 | Midjourney v5 | r1ef16e0dt |
| img_26.jpg | 16 | Midjourney v5 | r066b256at |
| img_44.jpg | 17 | DALL·E 2 | r1ca2ef38t |
| img_11.jpg | 18 | Midjourney v5 | r12cf98bet |
| img_45.jpg | 19 | Midjourney v5 | r169c7350t |
| img_40.jpg | 20 | SDXL | r142787e2t |
| img_14.jpg | 21 | Firefly | r1683028at |
| img_21.jpg | 22 | Midjourney v5 | r00b3931bt |
| img_41.jpg | 23 | Firefly | r182ed662t |
| img_20.jpg | 24 | Midjourney v5 | r1a343192t |
| p_02.jpg | P1 | SD 1.4 | r0b735401t |
| p_01.jpg | P2 | Midjourney v5 | r07cfb432t |

Real photos (from Wikimedia Commons):

| File | Slot | Photographer | Source | License |
|---|---|---|---|---|
| img_37.jpg | 01 | Marc-Lautenbacher | [Fastnachtsumzug, Rottweil, Süddeutschland.jpg](https://commons.wikimedia.org/wiki/File:Fastnachtsumzug,_Rottweil,_S%C3%BCddeutschland.jpg) | CC BY-SA 4.0 |
| img_27.jpg | 02 | Safa Hovinen | [Horse riding in Arabianranta in Helsinki, Finland, 2023 December.jpg](https://commons.wikimedia.org/wiki/File:Horse_riding_in_Arabianranta_in_Helsinki,_Finland,_2023_December.jpg) | CC BY 2.0 |
| img_17.jpg | 03 | Simon Koopmann | [Landscape Arnisee-region.JPG](https://commons.wikimedia.org/wiki/File:Landscape_Arnisee-region.JPG) | CC BY-SA 2.5 |
| img_02.jpg | 04 | Jakub Hałun | [Babia Góra, 20230304 0651 3162.jpg](https://commons.wikimedia.org/wiki/File:Babia_G%C3%B3ra,_20230304_0651_3162.jpg) | CC BY-SA 4.0 |
| img_18.jpg | 05 | Ggia | [20101020 Sheep shepherd at Vistonida lake Glikoneri Rhodope Prefecture](https://commons.wikimedia.org/wiki/File:20101020_Sheep_shepherd_at_Vistonida_lake_Glikoneri_Rhodope_Prefecture_Thrace_Greece.jpg) | CC BY-SA 3.0 |
| img_31.jpg | 06 | Satdeep Gill | [Common pigeon at Waterlow Park, London 01.jpg](https://commons.wikimedia.org/wiki/File:Common_pigeon_at_Waterlow_Park,_London_01.jpg) | CC BY-SA 4.0 |
| img_25.jpg | 07 | Humphrey Bolton | [Track to Dawson Wood, Thackley - geograph.org.uk - 2321738.jpg](https://commons.wikimedia.org/wiki/File:Track_to_Dawson_Wood,_Thackley_-_geograph.org.uk_-_2321738.jpg) | CC BY-SA 2.0 |
| img_12.jpg | 08 | Godot13 | [RUS-2016-SPB-Monument to Nicholas I of Russia.jpg](https://commons.wikimedia.org/wiki/File:RUS-2016-SPB-Monument_to_Nicholas_I_of_Russia.jpg) | CC BY-SA 4.0 |
| img_04.jpg | 09 | Wilfredo Rodríguez (Wilfredor) | [Restaurant in Place D'Youville, Quebec City.jpg](https://commons.wikimedia.org/wiki/File:Restaurant_in_Place_D%27Youville,_Quebec_City.jpg) | CC0 |
| img_46.jpg | 10 | Petar Milošević | [Staircase of the National Museum of Slovenia.jpg](https://commons.wikimedia.org/wiki/File:Staircase_of_the_National_Museum_of_Slovenia.jpg) | CC BY-SA 4.0 |
| img_34.jpg | 11 | SPUR | [San Jose - Fountain Alley (10286343175).jpg](https://commons.wikimedia.org/wiki/File:San_Jose_-_Fountain_Alley_(10286343175).jpg) | CC BY 2.0 |
| img_15.jpg | 12 | Didier Descouens | [Villemur-sur-Tarn La Mairie sur le Tarn.jpg](https://commons.wikimedia.org/wiki/File:Villemur-sur-Tarn_La_Mairie_sur_le_Tarn.jpg) | CC BY-SA 3.0 |
| img_09.jpg | 13 | MattiPaavola | [Church cabin in Utsjoki.JPG](https://commons.wikimedia.org/wiki/File:Church_cabin_in_Utsjoki.JPG) | CC BY-SA 3.0 |
| img_28.jpg | 14 | Ivar Leidus | [Apis mellifera - Melilotus albus - Keila.jpg](https://commons.wikimedia.org/wiki/File:Apis_mellifera_-_Melilotus_albus_-_Keila.jpg) | CC BY-SA 4.0 |
| img_05.jpg | 15 | Medium69 (William Crochot) | [Personnage Disney - Le Roi lion - 20150804 16h48 (10953).jpg](https://commons.wikimedia.org/wiki/File:Personnage_Disney_-_Le_Roi_lion_-_20150804_16h48_(10953).jpg) | CC BY-SA 4.0 |
| img_36.jpg | 16 | Rainer Halama | [Narrentag-Oberndorf 2024-Nachtumzug-07985.jpg](https://commons.wikimedia.org/wiki/File:Narrentag-Oberndorf_2024-Nachtumzug-07985.jpg) | CC BY-SA 4.0 |
| img_10.jpg | 17 | Dietmar Rabich | [Dülmen, Wildpark -- 2015 -- 8808.jpg](https://commons.wikimedia.org/wiki/File:D%C3%BClmen,_Wildpark_--_2015_--_8808.jpg) | CC BY-SA 4.0 |
| img_19.jpg | 18 | Julian Herzog (Website) | [Grand Canal Santa Maria della Salute Vaporetto Gondola Venice 01.jpg](https://commons.wikimedia.org/wiki/File:Grand_Canal_Santa_Maria_della_Salute_Vaporetto_Gondola_Venice_01.jpg) | CC BY 4.0 |
| img_08.jpg | 19 | Jebulon | [Church ruins Hadrian's library Athens Greece.jpg](https://commons.wikimedia.org/wiki/File:Church_ruins_Hadrian%27s_library_Athens_Greece.jpg) | CC0 |
| img_39.jpg | 20 | Rijin | [Winged Victory of Samothrace (1).jpg](https://commons.wikimedia.org/wiki/File:Winged_Victory_of_Samothrace_(1).jpg) | CC BY-SA 4.0 |
| img_47.jpg | 21 | Matti Blume | [Accra Market, Accra (P1100247).jpg](https://commons.wikimedia.org/wiki/File:Accra_Market,_Accra_(P1100247).jpg) | CC BY-SA 4.0 |
| img_23.jpg | 22 | The Cosmonaut | [Cheops Mountain seen the Sir Donald Trail.jpg](https://commons.wikimedia.org/wiki/File:Cheops_Mountain_seen_the_Sir_Donald_Trail.jpg) | CC BY-SA 2.5 ca |
| img_24.jpg | 23 | Sergey Pesterev | [Lake Baikal in winter.jpg](https://commons.wikimedia.org/wiki/File:Lake_Baikal_in_winter.jpg) | CC BY-SA 4.0 |
| img_33.jpg | 24 | Arild Vågen | [Nordiska Museet Mars 2013.jpg](https://commons.wikimedia.org/wiki/File:Nordiska_Museet_Mars_2013.jpg) | CC BY-SA 3.0 |
| p_04.jpg | P1 | Vyacheslav Argenberg | [Balancing rock, Atsgara Valley, Mount Zagedan, Caucasus Mountains.jpg](https://commons.wikimedia.org/wiki/File:Balancing_rock,_Atsgara_Valley,_Mount_Zagedan,_Caucasus_Mountains.jpg) | CC BY 4.0 |
| p_03.jpg | P2 | Roman Eisele | [Beilstein - Schmidhausen - Müller-Thurgau-Weg - gelb-rote Tulpenblüten](https://commons.wikimedia.org/wiki/File:Beilstein_-_Schmidhausen_-_M%C3%BCller-Thurgau-Weg_-_gelb-rote_Tulpenbl%C3%BCten_mit_Regentropfen_(RQCD2782).jpg) | CC BY-SA 4.0 |

## Testing on your computer

In a terminal, go into this folder and run:

```
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser. (Opening `index.html` by double-clicking can also work, but a local server is safer.)

## Putting it on GitHub Pages

1. Make a GitHub account if you don't have one (github.com).
2. Click **+** (top right) -> **New repository**. Name it something like `q370_experiment`, set it to **Public**, and click **Create repository**.
3. On the new repo page, click **uploading an existing file**.
4. Drag in `index.html`, `experiment.js`, `style.css`, and the `images` folder. (You don't need `analysis.R`, `data/`, or `make_placeholders.py` for the website, but it's fine to include them.) Click **Commit changes**.
5. Go to the repo's **Settings** tab -> **Pages** (left menu).
6. Under **Build and deployment**, set Source to **Deploy from a branch**, Branch to **main**, folder **/ (root)**. Click **Save**.
7. Wait a minute or two, then refresh the Pages settings. It will show your link, like `https://cameronyeee.github.io/q370-experiment/`.
8. Open the link on your phone and do a full run to check it. Use `?order=A` / `?order=B` at the end of the link to set the order.

If you change something later, upload the new file the same way (it replaces the old one). The site updates in a minute or two.

## Note on phones

On some phones (especially iPhones) the Download button may not save a file. If that happens, tap in the data box, select all, copy, and paste it into a note or email.
