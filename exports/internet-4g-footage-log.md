# Footage log: "4G छ, Internet खै?" reel

Date: 22 Dec 2026. Stock footage, stills and sound effects sourced for the HelloWokil vertical reel (1080×1920, 30 fps) about mobile data failing when the power goes out in Nepal.

**v2 (22 Dec 2026):** still no stock footage. The new opening (`Opening.tsx`) is our own Remotion illustration; the voices are Kamal Subedi (office worker) and Viraj (narrator), both ElevenLabs eleven_v4. New in the opening from the Mixkit set listed below: office ambience, light-switch click, chair squeak, sliding door, footsteps and very quiet distant traffic. The rooftop wind was taken out (your feedback: the background was too loud under the story). The music bed was made again for the new timing (`scripts/internet-4g/sound.py`). TechPana's "काठमाडौँमै पनि विद्युत् जाँदा…" capture is no longer in the video.

**What the final reel uses (22 Dec 2026):** the short film and every scene are our own Remotion illustration, real news and official captures, and the real HelloWokil app screens. None of the stock clips or stills below are in the video, because no Nepal tower footage exists on the free libraries and foreign towers would have needed labels. To keep the repository small, the clips and stills were taken out of `remotion/public/`; every source page is listed here if we want one later. The sound effects that are used stayed in `remotion/public/sfx/internet-4g/` (54 files); the unused ones were removed.

**Where the files were when sourced**
- Clips: `remotion/public/footage/internet-4g/` (21 clips, about 221 MB).
- Stills: `stills/` in the same folder.
- 480 px middle-frame thumbnails: `thumbs/` in the same folder.
- Sound effects: `remotion/public/sfx/internet-4g/`.

**Video processing**
- Codec: H.264 (high), yuv420p, 30 fps, CRF 19, preset slow, `+faststart`.
- Audio removed and metadata stripped.
- Scaled with Lanczos so the long side is at most 1920 px; original orientation kept.
- Each clip is trimmed to the section shown below, at most 20 s.

**Still processing**
- Stills are Wikimedia Commons 1280 px renditions, re-saved as JPEG q90 without metadata.
- Two originals are smaller than 1280 px. They were resized back to their original width (see the table).

**Sound processing**
- Converted to 48 kHz, 16-bit, stereo WAV.
- Trimmed tight, or cut to the range shown.
- Short fades added: 0.5–0.8 s on ambiences.
- Peak-normalised to −3.0 dBFS, metadata stripped.

**Location rule**
- A clip only stands for Nepal or Kathmandu if its source page says so in the title, description or tags.
- Foreign or unlocated clips have "not-nepal" in the file name and are marked below.
- No AI-generated footage was kept.

## Kept video clips

| File | What it shows | Location as stated by source | Source page | Direct file | Creator | Licence | Attribution | Original | Section kept |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `rooftop-telecom-tower-residential-india-not-nepal.mp4` | Locked-off shot of a red-and-white mobile tower with antenna panels on a house roof. Next to it are an equipment shelter (the site cabinet), laundry drying and trees. Overcast, no people. **Best match for "the tower on a neighbour's roof".** | Title "Rooftop Telecom Tower in Quiet Indian Locality"; tags India, Indian Terrace, Cell Tower. **Not Nepal.** | https://www.pexels.com/video/rooftop-telecom-tower-in-quiet-indian-locality-40057545/ | https://videos.pexels.com/video-files/40057545/17098510_1920_1080_24fps.mp4 | Ashish Jatiani (https://www.pexels.com/@ashish-jatiani-3221174/) | Pexels Licence | Not required | 1920×1080, 24 fps, 12.5 s | Whole clip, 0–12.5 s |
| `cell-tower-antenna-panels-trees-india-not-nepal.mp4` | Closer locked-off shot of the same kind of red-and-white tower: antenna panels and radio units, trees around. No people. | Title "Cell Tower Amidst Greenery at Sunset"; tags India, 4g, 5g. **Not Nepal.** | https://www.pexels.com/video/cell-tower-amidst-greenery-at-sunset-40057550/ | https://videos.pexels.com/video-files/40057550/17098440_1920_1080_24fps.mp4 | Ashish Jatiani (https://www.pexels.com/@ashish-jatiani-3221174/) | Pexels Licence | Not required | 1920×1080, 24 fps, 12.5 s | Whole clip |
| `cell-towers-silhouette-orange-sky-india-not-nepal.mp4` | Two cell-tower tops with antenna panels, silhouetted against an orange sky with moving clouds. Reads as dusk. No people. | Title "A Shot of Cell Site Tower on a Moving Clouds Background". The page's location field says Ahmedabad, Gujarat; this may be the creator's base. **Not Nepal.** | https://www.pexels.com/video/a-shot-of-cell-site-tower-on-a-moving-clouds-background-4280974/ | https://videos.pexels.com/video-files/4280974/4280974-hd_1920_1080_25fps.mp4 | Kamlesh Khatri (https://www.pexels.com/@kamlesh-khatri-366650/) | Pexels Licence | Not required | 1920×1080, 25 fps, 15.2 s | Whole clip |
| `cell-tower-sun-behind-vertical-india-not-nepal.mp4` | **Vertical.** Low-angle shot of a lattice tower with the sun flaring behind it and hazy hills. No people. | Title "Sunrise Behind a Remote Cell Tower". Location field: Golaghat, Assam, India. **Not Nepal.** | https://www.pexels.com/video/sunrise-behind-a-remote-cell-tower-38416506/ | https://videos.pexels.com/video-files/38416506/16313627_1080_1920_30fps.mp4 | Mangalam Bhargava (https://www.pexels.com/@mangalam-bhargava-852630295/) | Pexels Licence | Not required | 1080×1920, 30 fps, 10 s | Whole clip |
| `communication-tower-low-angle-vertical-vietnam-not-nepal.mp4` | **Vertical.** Low-angle shot of a red-and-white lattice tower beside a building roof, against blue sky and big clouds. No people. | Title "Aerial View of Industrial Communication Tower"; tags 4g, 5g, Telecom. Location field: Trà Vinh, Vietnam. **Not Nepal.** | https://www.pexels.com/video/aerial-view-of-industrial-communication-tower-40899201/ | https://videos.pexels.com/video-files/40899201/17485311_1080_1920_30fps.mp4 | Sum Romeo (https://www.pexels.com/@sum-romeo-2165582506/) | Pexels Licence | Not required | 2160×3840, 30 fps, 8.4 s | Whole clip (1080×1920 rendition) |
| `telecom-tower-antennas-aerial-technician-not-nepal.mp4` | Drone shot rising past a red-and-white tower, close to the antenna panels and dishes, over a town of tin roofs. A technician appears small on the tower. | Title "GSM"; description "technician maintaining a wireless communication tower amidst urban landscape". Place not stated; the landscape is clearly **not Nepal**. | https://www.pexels.com/video/gsm-17511222/ | https://videos.pexels.com/video-files/17511222/17511222-hd_1920_1080_30fps.mp4 | mataki klimtetou (https://www.pexels.com/@mataki-klimtetou-346900057/) | Pexels Licence | Not required | 3840×2160, 29.97 fps, 8.4 s | Whole clip (1920×1080 rendition) |
| `technician-climbing-cell-tower-aerial-thailand-not-nepal.mp4` | Drone shot of a technician climbing and working on a cell tower with antenna panels; flat green countryside and a village below. The technician is small and his face can't be read. | Title "Man Working On A Tower With View Of Landscape". Location field: Ubon Ratchathani, Thailand. **Not Nepal.** | https://www.pexels.com/video/man-working-on-a-tower-with-view-of-landscape-1856306/ | https://videos.pexels.com/video-files/1856306/1856306-hd_1280_720_30fps.mp4 | Suraphat Nuea-on (https://www.pexels.com/@suraphat/) | Pexels Licence | Not required | 1280×720, 30 fps, 58 s | 24–44 s (20 s). **Only 720p.** |
| `technicians-installing-antenna-radio-tower-not-nepal.mp4` | Low angle: two technicians fit equipment on a tower platform against a bright blue sky. Backlit; faces in profile, partly readable. | Title "Technicians Installing Equipment on Radio Tower". Place not stated; **not Nepal / unknown**. | https://www.pexels.com/video/technicians-installing-equipment-on-radio-tower-41072530/ | https://videos.pexels.com/video-files/41072530/17581329_2400_1080_30fps.mp4 | Circuit Occidental (https://www.pexels.com/@circuit-occidental-2152520313/) | Pexels Licence | Not required | 3840×1728, 29.7 fps, 6.8 s | Whole clip, scaled to 1920×864 (wide; crop for vertical) |
| `technician-battery-bank-cabinet-vertical-saudi-not-nepal.mp4` | **Vertical.** A technician in a work shirt and balaclava kneels at an open shelter, working on a rack of large backup batteries (two rows, cables, junction boxes). A helmet lies on the step. **Best "battery backup at the site" shot.** | Title "Electrician Installing Industrial Battery Bank"; tags Battery Bank. Location field: Saudi Arabia. **Not Nepal.** | https://www.pexels.com/video/electrician-installing-industrial-battery-bank-36167829/ | https://videos.pexels.com/video-files/36167829/15338268_1080_1920_30fps.mp4 | Mumtaz Niazi (https://www.pexels.com/@mumtaz-niazi-18390768/) | Pexels Licence | Not required | 2160×3840, 30 fps, 10.9 s | 0–7.8 s (cut before he stands up and his face shows) |
| `technician-battery-bank-shelter-saudi-not-nepal.mp4` | Wide version of the same scene: an open equipment shelter with the battery rack, the technician working from the step. | Title "Electrician Working on Industrial Battery Bank". Location field: Saudi Arabia. **Not Nepal.** | https://www.pexels.com/video/electrician-working-on-industrial-battery-bank-36167827/ | https://videos.pexels.com/video-files/36167827/15338265_1920_1080_23fps.mp4 | Mumtaz Niazi (https://www.pexels.com/@mumtaz-niazi-18390768/) | Pexels Licence | Not required | 3840×2160, 23.08 fps, 8.9 s | 0–7.4 s (cut before his face shows) |
| `router-ethernet-cables-leds-close-up-not-nepal.mp4` | Close-up of a network switch or router: green and orange port LEDs, white and yellow Ethernet cables plugged in, shallow focus. The brand area is out of focus and unreadable; the cable print "TIA 568B" is visible. | Description "Ethernet cables connected to a router in a close-up shot indoors". Location field: Italy. Generic. | https://www.pexels.com/video/a-close-up-video-of-cable-wires-connected-on-a-motherboard-7140937/ | https://videos.pexels.com/video-files/7140937/7140937-hd_1920_1080_24fps.mp4 | MrColo (https://www.pexels.com/@mrcolo-12653218/) | Pexels Licence | Not required | 3840×2160, 24 fps, 14.3 s | 0–10 s |
| `power-button-press-green-ring-light.mp4` | Macro shot: a finger presses a round metal power button and its ring lights up green. Fits "power back on". No logos. | Not stated (generic studio shot). | https://www.pexels.com/video/a-power-on-button-with-a-circle-light-around-4207976/ | https://videos.pexels.com/video-files/4207976/4207976-hd_2048_1080_24fps.mp4 | K (https://www.pexels.com/@kelly/) | Pexels Licence | Not required | 4096×2160, 24 fps, 14.9 s | 0–9 s, scaled to 1920×1012 |
| `phone-blank-screen-candlelight-dark-room-vertical-not-nepal.mp4` | **Vertical.** A hand holds a phone with a **blank white screen** in a dark, warm, candlelit room (a candle at the top, a lampshade glow); the other hand taps and scrolls. No face. Because the screen is blank, a "loading / no internet" UI can be composited onto it; that needs a corner-pin track. | Description "smartphone with a white screen in a dimly lit candlelit setting". Location field: Warsaw, Poland. Generic. | https://www.pexels.com/video/person-touching-the-screen-of-a-cellphone-6279147/ | https://videos.pexels.com/video-files/6279147/6279147-hd_1080_1920_30fps.mp4 | Artem Podrez (https://www.pexels.com/@artempodrez/) | Pexels Licence | Not required | 2160×3840, 30 fps, 14.6 s | Whole clip (1080×1920 rendition) |
| `patan-narrow-street-quiet-vertical.mp4` | **Vertical.** Locked-off shot down a quiet, narrow old-town street: brick houses, wooden windows, overhead wires; a few scooters pass. No close faces. Fits "an inner lane away from the main road". | Title "Peaceful Stroll Through Patan's Narrow Streets"; tags Kathmandu, Lalitpur, Patan, Nepal. | https://www.pexels.com/video/peaceful-stroll-through-patan-s-narrow-streets-37561051/ | https://videos.pexels.com/video-files/37561051/15916097_1080_1920_30fps.mp4 | Anil Prasad Shrestha (https://www.pexels.com/@eanil/) | Pexels Licence | Not required | 2160×3840, 30 fps, 20.3 s | 0–16 s |
| `boudha-alley-walk-toward-stupa-vertical.mp4` | **Vertical.** Walking through a narrow alley between white houses that opens onto Boudhanath Stupa with prayer flags; monks and visitors walk ahead. | Title "Bustling Alleyway Near Boudhanath Stupa"; tags Boudhanath, Kathmandu, Nepal. | https://www.pexels.com/video/bustling-alleyway-near-boudhanath-stupa-39115959/ | https://videos.pexels.com/video-files/39115959/16646044_1080_1920_60fps.mp4 | Bibek Bohara (https://www.pexels.com/@bibekbohara/) | Pexels Licence | Not required | 2160×3840, 60 fps, 14.8 s | 5.0–10.8 s (cut before an umbrella and a close face). A woman in yellow comes close at the end. |
| `kathmandu-narrow-inner-lane-walk-wide.mp4` | Wide-angle (fisheye) walk into empty, narrow brick lanes: wooden doors, parked motorbikes under covers, bunting overhead. No people. Best POV for "walking from the street into a narrow lane". | Title "Charming Narrow Alleys of Kathmandu"; tags Kathmandu, Nepal. | https://www.pexels.com/video/charming-narrow-alleys-of-kathmandu-39404881/ | https://videos.pexels.com/video-files/39404881/16778352_1922_1080_50fps.mp4 | Shital Khadgi (https://www.pexels.com/@shital-khadgi-495854046/) | Pexels Licence | Not required | 2704×1520, 50 fps, 28.8 s | 2–14 s (1920×1078) |
| `kathmandu-busy-street-crowd-motorbikes-vertical.mp4` | **Vertical.** A busy paved old-city street: pedestrians (many tourists), motorbikes, a cyclist, taxis, overhead wires. Faces at medium distance; one white car's plate is partly readable. | Title "Bustling Street Scene in Kathmandu, Nepal"; tags Kathmandu, Nepal. | https://www.pexels.com/video/bustling-street-scene-in-kathmandu-nepal-33692875/ | https://videos.pexels.com/video-files/33692875/14311886_1080_1920_30fps.mp4 | Anil Prasad Shrestha (https://www.pexels.com/@eanil/) | Pexels Licence | Not required | 2160×3840, 30 fps, 20.3 s | 0–15 s |
| `kathmandu-indra-chowk-dense-crowd-market.mp4` | High-angle shot of a **very dense crowd** packed into Indra Chowk market (festival shopping). Real-world picture for "too many users on one tower". Faces are small. | Title "Vibrant Market at Indra Chowk, Kathmandu"; tags Indra Chowk, Kathmandu, Nepal. | https://www.pexels.com/video/vibrant-market-at-indra-chowk-kathmandu-34093834/ | https://videos.pexels.com/video-files/34093834/14460313_1920_1080_30fps.mp4 | Anil Prasad Shrestha (https://www.pexels.com/@eanil/) | Pexels Licence | Not required | 3840×2160, 30 fps, 22.2 s | 0–15 s |
| `kathmandu-rooftops-water-tanks-terraces-aerial.mp4` | Drone shot rising from a **rooftop terrace with potted plants, black water tanks and a prayer-flag pole** above a lane, then over dense Kathmandu rooftops (water tanks, tin roofs). On the first terrace a person tends plants, seen from above (no face). **Best "rooftop" setting.** | Description "Drone footage capturing gardens and rooftops in Kathmandu, Nepal"; tags Kathmandu, Nepal. | https://www.pexels.com/video/aerial-shot-of-a-town-9250712/ | https://videos.pexels.com/video-files/9250712/9250712-hd_1920_1080_30fps.mp4 | Karma Rayshar (https://www.pexels.com/@karma-rayshar-35453148/) | Pexels Licence | Not required | 1920×1080, 29.97 fps, 13.2 s | Whole clip |
| `kathmandu-rooftop-water-tanks-clouds-timelapse.mp4` | Time-lapse from a rooftop: black water tanks on neighbouring roofs and the edge of a tall house, with fast clouds in a deep-blue daytime sky. | Description "Beautiful view of Kathmandu skyline with dynamic clouds and blue sky"; tags Kathmandu, Nepal. | https://www.pexels.com/video/cloud-formation-video-in-time-lapse-5200078/ | https://videos.pexels.com/video-files/5200078/5200078-hd_1920_1080_30fps.mp4 | Aananda Bhandari (https://www.pexels.com/@aananda-bhandari-3165868/) | Pexels Licence | Not required | 1920×1080, 29.97 fps, 60 s | 0–20 s |
| `kathmandu-sunset-rooftops-tree-dusk.mp4` | A low orange sun sets behind a tree and city houses; hazy dusk sky. Hand-held. | Description "…sunrise over vibrant Kathmandu"; tags Kathmandu, Nepal, Dusk. The title says sunrise, but it reads as dusk. | https://www.pexels.com/video/close-up-shot-of-the-sunrise-4124963/ | https://videos.pexels.com/video-files/4124963/4124963-hd_1920_1080_30fps.mp4 | Ram Nath Ghimire (https://www.pexels.com/@ram-nath-ghimire-1963097/) | Pexels Licence | Not required | 1920×1080, 29.97 fps, 26.5 s | 0–16 s |

## Kept stills (Wikimedia Commons)

CC BY and CC BY-SA require the credit line shown, in a caption or in the end credits. For CC BY-SA, also note the licence and that the image was cropped or animated.

| File | What it shows | Location / date as stated | Commons page | Direct file (original) | Author | Licence | Credit line | Original size |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `pokhara-hilltop-mobile-tower-antennas-2009.jpg` | **A real mobile tower in Nepal.** A tall lattice tower with sector antennas and a microwave dish on a green hilltop; a small white shrine and stone houses below, ridges behind. One person stands at its foot (small). **The only Nepal tower image found.** | "View of Phewa Lake, Pokhara (52)", 9 Aug 2009; category Telecommunications in Nepal | https://commons.wikimedia.org/wiki/File:View_of_Phewa_Lake,_Pokhara_(52).JPG | https://upload.wikimedia.org/wikipedia/commons/3/3b/View_of_Phewa_Lake%2C_Pokhara_%2852%29.JPG | Sabin K. Khadka | CC BY-SA 3.0 | "Photo: Sabin K. Khadka, CC BY-SA 3.0, via Wikimedia Commons" | 768×1024; saved at 768×1024. Small, so use it in a card, not full-screen. |
| `kathmandu-rooftops-water-tanks-sunset-sky-2013.jpg` | A wide orange and violet sunset sky over a silhouetted Kathmandu skyline with rooftop water tanks and hills. | "Kathmandu sky at sunset from the roof terrace of the Kathmandu Eco Hotel", Feb 2013 | https://commons.wikimedia.org/wiki/File:KATHMANDU_SKY_AT_SUNSET_FROM_THE_ROOF_TERRACE_OF_THE_KATHMANDU_ECO_HOTEL_NEPAL_FEB_2013_(8568286641).jpg | https://upload.wikimedia.org/wikipedia/commons/b/bb/KATHMANDU_SKY_AT_SUNSET_FROM_THE_ROOF_TERRACE_OF_THE_KATHMANDU_ECO_HOTEL_NEPAL_FEB_2013_%288568286641%29.jpg | calflier001 (Flickr) | CC BY-SA 2.0 | "Photo: calflier001, CC BY-SA 2.0, via Wikimedia Commons" | 5156×2839 (saved 1280×705) |
| `kathmandu-thamel-roof-terrace-sunset-2013.jpg` | A roof terrace at dusk (parapet wall, potted plants, a chair) with Thamel houses, hills and a pink sky. A thin antenna mast on the left. **A real rooftop reference for the character's rooftop scene.** | "Kathmandu rooftops at sunset taken from the roof terrace of the Eco Hotel in Thamel Marg", Feb 2013 | https://commons.wikimedia.org/wiki/File:KATHMANDU_ROOFTOPS_AT_SUNSET_TAKEN_FROM_THE_ROOF_TERRACE_OF_THE_ECO_HOTEL_IN_THAMMEL_MARG_NEPAL_FEB_2013_(8562532486).jpg | https://upload.wikimedia.org/wikipedia/commons/9/9c/KATHMANDU_ROOFTOPS_AT_SUNSET_TAKEN_FROM_THE_ROOF_TERRACE_OF_THE_ECO_HOTEL_IN_THAMMEL_MARG_NEPAL_FEB_2013_%288562532486%29.jpg | calflier001 (Flickr) | CC BY-SA 2.0 | "Photo: calflier001, CC BY-SA 2.0, via Wikimedia Commons" | 5184×3456 (saved 1280×853) |
| `kathmandu-terrace-sunset-wires-rooftop-antenna-2024.jpg` | View from a house terrace at sunset: a mackerel sky, electric poles and wires, and houses, one with **rooftop cell antennas** on the right. Near-vertical. | "Beautiful Sunset View Kathmandu", 14 May 2024; the author says it was taken from their house terrace in Kathmandu | https://commons.wikimedia.org/wiki/File:Beautiful_Sunset_View_Kathmandu.jpg | https://upload.wikimedia.org/wikipedia/commons/a/a3/Beautiful_Sunset_View_Kathmandu.jpg | Oopy.prs | CC BY 4.0 | "Photo: Oopy.prs, CC BY 4.0, via Wikimedia Commons" | 720×955; saved 720×955 (small) |
| `kathmandu-valley-city-lights-night-from-champadevi-2015.jpg` | Kathmandu valley at night from a hill: a carpet of city lights under a dark sky, with a winding lit road. | "Kathmandu, the capital city of Nepal glowing at Night"; the description says it was seen from Champadevi hill; 28 Feb 2015 | https://commons.wikimedia.org/wiki/File:Kathmandu,_the_capital_city_of_Nepal_glowing_at_Night.jpg | https://upload.wikimedia.org/wikipedia/commons/5/51/Kathmandu%2C_the_capital_city_of_Nepal_glowing_at_Night.jpg | Saroj Pandey | CC BY-SA 3.0 | "Photo: Saroj Pandey, CC BY-SA 3.0, via Wikimedia Commons" | 3888×2592 (saved 1280×853) |
| `nepal-telecom-building-sundhara-2025.jpg` | Nepal Telecom's curved glass head-office building at Sundhara, with the **"NEPAL TELECOM" sign and antennas on its roof** and a lattice tower at the right edge. A few passers-by; one young man in profile. | "Nepal Telecom Building Sundhara", 25 Jun 2025 | https://commons.wikimedia.org/wiki/File:Nepal_Telecom_Building_Sundhara.jpg | https://upload.wikimedia.org/wikipedia/commons/7/73/Nepal_Telecom_Building_Sundhara.jpg | Ganesh Paudel | CC BY-SA 4.0 | "Photo: Ganesh Paudel, CC BY-SA 4.0, via Wikimedia Commons" | 4096×3072 (saved 1280×960) |

## Existing clips that fit (in earlier reels' folders; not copied)

The licence and creator of each file are recorded in the log named in the last column.

| Need | File | Note | Log |
| --- | --- | --- | --- |
| 4 Power cut at home | `remotion/public/footage/loadshedding/candle-by-window-dark-room-night.mp4` | Dark room, a candle lit on a window sill | `exports/loadshedding-footage-log.md` |
| 4 Power cut at home | `remotion/public/footage/loadshedding/candle-lit-with-match-dark.mp4` | A match lights a candle in the dark | same |
| 4 Power off | `remotion/public/footage/loadshedding/hand-flicking-breaker-switches-panel.mp4` | A finger flicks breaker switches | same |
| 4 Phone in the dark | `remotion/public/footage/safe-nepal/hands-typing-phone-dark.mp4` | Hands typing on a phone in the dark; no face | `exports/safe-nepal-footage-log.md` |
| 4 Phone in the dark | `remotion/public/footage/safe-nepal/woman-phone-dark-room-vertical.mp4`, `emergency-response/woman-worried-phone-call-dark-bedroom.mp4` | A woman with a phone in a dark room. Our character is a man, so use with care. | safe-nepal and emergency-response logs |
| Clock / waiting | `remotion/public/footage/emergency-response/ticking-clock-close-up.mp4` | Ticking clock close-up | `exports/emergency-response-footage-log.md` |
| 3 Kathmandu evening street | `remotion/public/footage/loadshedding/kathmandu-evening-market-lane-lights-high-angle-vertical.mp4` | Vertical; a dusk market lane with shop lights | loadshedding log |
| 3 Kathmandu street | `remotion/public/footage/loadshedding/kathmandu-market-street-shoppers-overhead-wires.mp4`, `kathmandu-street-cycle-vendor-pedestrians-vertical.mp4` | A daytime street with overhead wires; a vertical street | same |
| 3 Night street | `remotion/public/footage/loadshedding/nepal-night-street-crowd-festival-lights-from-behind.mp4`, `women-safety/kathmandu-night-street-lights-crowd-from-behind.mp4` | Night crowds seen from behind | loadshedding and women-safety logs |
| 5 Kathmandu rooftops / skyline | `remotion/public/footage/emergency-response/kathmandu-aerial-rooftops-hills-morning.mp4` | Rooftops with water tanks and a Nepal flag (morning) | emergency-response log |
| 5 Kathmandu rooftops / skyline | `remotion/public/footage/traffic-jam/kathmandu-rooftops-skyline-establishing.mp4` | Rooftops with flags | `exports/traffic-jam-footage-log.md` |
| 5 Evening skyline | `remotion/public/footage/silicon-valley/kathmandu-aerial-sunset-haze.mp4`, `kathmandu-aerial-rise-rooftops-swayambhu-hill.mp4`, `kathmandu-valley-high-view-himalaya.mp4` | Kathmandu aerials; the sunset haze fits "evening" | `exports/silicon-valley-footage-log.md` |
| 5 Skyline, dark | `remotion/public/footage/women-safety/kathmandu-dharahara-skyline-dark-clouds.mp4` | Dharahara skyline under dark clouds | women-safety log |
| Congestion | `remotion/public/footage/silicon-valley/kathmandu-traffic-jam-high-angle-vertical.mp4` | A real jam, for a "network jam = traffic jam" cut | silicon-valley log |
| 6 Network / data | `remotion/public/footage/silicon-valley/data-centre-server-racks-blue-close-up.mp4`, `network-cables-blue-led-close-up.mp4` | Real footage; server units and rack cables with LEDs | silicon-valley log |
| 6 Network / data | `remotion/public/footage/silicon-valley/fibre-optic-blue-light-strands.mp4` | Tagged "digital art" on Pexels; check that it doesn't look CG | same |
| 6 Data centre | `remotion/public/footage/loadshedding/data-centre-building-aerial-not-nepal.mp4` | Real exterior, **not Nepal** | loadshedding log |
| Grid | `remotion/public/footage/loadshedding/electrical-substation-aerial-not-nepal.mp4`; `silicon-valley/stills/nepal-chilime-switchyard-transmission-still.jpg` | A substation (not Nepal); the Chilime switchyard (Nepal; Commons credit needed) | loadshedding and silicon-valley logs |
| Typing (meeting scene) | `remotion/public/footage/silicon-valley/hands-typing-keyboard-close-up.mp4` | Hands typing on a laptop | silicon-valley log |
| Nepal Telecom sign | `remotion/public/footage/loadshedding/stills/kathmandu-singha-durbar-main-building-gate-road-2011.jpg` | Has a Nepal Telecom sign (that log says to crop it) | loadshedding log |

Do not reuse:
- `traffic-jam/kathmandu-jam-overhead-ashmi-gaire.mp4` (no licence yet);
- `women-safety/hook-rec-*` (licence unknown);
- `silicon-valley/data-centre-aisle-dolly-vertical-ai-generated.mp4` (AI-generated).

## Sound effects (new, Mixkit)

All 68 files (about 46 MB) are in `remotion/public/sfx/internet-4g/`.

- **Licence:** all are under the **Mixkit Sound Effects Free License**. None needs attribution.
- **Direct file URLs** follow the pattern `https://assets.mixkit.co/active_storage/sfx/<ID>/<ID>.wav`. Each was taken from the item's download modal, `https://mixkit.co/free-sound-effects/download/<ID>/`.
- **Page column:** the Mixkit listing page where the item was found.
- **Originals:** all were 44.1 kHz WAV.

| File | What it is | Mixkit ID, title | Page | Original | Kept / processing |
| --- | --- | --- | --- | --- | --- |
| `office-ambience-murmur-keys.wav` | Office room tone with distant keys and murmur | 447, "Office ambience" | https://mixkit.co/free-sound-effects/discover/office/ | 42.1 s | 19.0–31.0 s (12 s). Avoids tonal events at 13–18.5 s (probably the phone ring named in the tags) and a bang at 32 s. **Ear-check for words.** |
| `room-tone-low.wav` | Quiet, low, steady room tone (dark) | 3080, "Cinematic room tone" | https://mixkit.co/free-sound-effects/discover/room/ | 60.0 s | 2–17 s |
| `laptop-typing-steady.wav` | Steady typing on a laptop | 2531, "Typing on a laptop keyboard" | https://mixkit.co/free-sound-effects/discover/keyboard/ | 19.6 s | 0–10 s |
| `laptop-typing-burst-search.wav` | A short typing burst (a search query) | 2537, "Laptop keyboard typing sequence" | https://mixkit.co/free-sound-effects/discover/keyboard/ | 13.4 s | 1.75–4.15 s |
| `laptop-key-press-single.wav` | One key press (Enter) | 2541, "Single key press in a laptop" | https://mixkit.co/free-sound-effects/discover/keyboard/ | 0.26 s | 0.16 s, +16 dB (quiet source) |
| `call-join-tone.wav` | Soft rising UI tone; a generic "joined the call" | 2574, "Software interface start" | https://mixkit.co/free-sound-effects/discover/interface/ | 2.35 s | 1.91 s |
| `call-disconnected-tone.wav` | Soft falling UI tone; a generic "call disconnected" | 2576, "Software interface remove" | https://mixkit.co/free-sound-effects/discover/interface/ | 2.16 s | 1.80 s |
| `call-leave-tone-short.wav` | Shorter "back / leave" UI tone | 2575, "Software interface back" | https://mixkit.co/free-sound-effects/discover/interface/ | 1.33 s | 1.21 s |
| `motor-wind-down-power-off.wav` | A motor winding down (a fan or appliance dying as the power goes) | 1811, "Electric kitchen mixer stop" | https://mixkit.co/free-sound-effects/discover/electric/ | 3.65 s | 0.09–3.40 s |
| `electronics-power-up-hum.wav` | An electronics hum rising up ("power is back") | 2602, "Electronics power up" | https://mixkit.co/free-sound-effects/discover/electricity/ | 5.02 s | 4.56 s |
| `electronics-power-down-reversed.wav` | The same sound reversed: the hum drops away (power cut) | 2602, "Electronics power up" (reversed) | same | 5.02 s | 4.44 s, reversed |
| `electric-charge-swell.wav` | A short electric swell | 3201, "Electric charge hum" | https://mixkit.co/free-sound-effects/discover/electricity/ | 2.5 s | 0.75 s |
| `power-bass-transition.wav` | A low synthetic bass swell (scene-change "power" transition) | 2296, "Synthetic power bass transition" | https://mixkit.co/free-sound-effects/discover/bass/ | 6.57 s | 6.13 s |
| `light-switch-off-click.wav` | A light-switch click | 2585, "On or off light switch tap" | https://mixkit.co/free-sound-effects/discover/switch/ | 1.11 s | 0.17 s |
| `switch-click-quick.wav` | A quick switch click (router or electronics off) | 2582, "Quick switch click" | https://mixkit.co/free-sound-effects/discover/switch/ | 1.04 s | 0.20 s |
| `phone-tap-select.wav` | A soft UI select click (screen tap) | 1109, "Select click" | https://mixkit.co/free-sound-effects/discover/click/ | 1.10 s | 0.44 s |
| `phone-tap-soft-tone.wav` | A tiny tonal tap | 2568, "Cool interface click tone" | https://mixkit.co/free-sound-effects/discover/click/ | 0.20 s | 0.11 s |
| `phone-keypad-taps.wav` | Several phone keyboard taps | 1393, "Smartphone typing" | https://mixkit.co/free-sound-effects/discover/phone/ | 4.5 s | 0–1.5 s |
| `sms-ping-1-bubble.wav` | Bubble-pop notification | 2357, "Bubble pop up alert notification" | https://mixkit.co/free-sound-effects/discover/notification/ | 0.38 s | Whole |
| `sms-ping-2-dry-pop.wav` | Dry-pop notification | 2356, "Dry pop up notification alert" | https://mixkit.co/free-sound-effects/discover/notification/ | 0.30 s | Whole |
| `sms-ping-3-digital.wav` | A quick digital two-note tone | 2866, "Digital quick tone" | https://mixkit.co/free-sound-effects/discover/notification/ | 1.29 s | 1.18 s |
| `sms-ping-4-long-pop.wav` | A longer pop | 2358, "Long pop" | https://mixkit.co/free-sound-effects/discover/notification/ | 0.48 s | Whole |
| `sms-ping-5-soft-ding.wav` | A soft ding | 2863, "Elevator tone" | https://mixkit.co/free-sound-effects/discover/notification/ | 1.38 s | 1.14 s |
| `error-negative-tap.wav` | A short negative UI tap | 2569, "Negative tone interface tap" | https://mixkit.co/free-sound-effects/discover/interface/ | 1.25 s | 0.34 s |
| `error-click.wav` | An error click | 1110, "Click error" | https://mixkit.co/free-sound-effects/discover/click/ | 1.11 s | 0.49 s |
| `error-reject-tone.wav` | A soft "reject" tone (failed to load) | 896, "Sci-Fi reject notification" | https://mixkit.co/free-sound-effects/discover/notification/ | 3.19 s | 1.13 s |
| `fail-system-beep.wav` | A short buzzer beep (fail) | 2964, "System beep buzzer fail" | https://mixkit.co/free-sound-effects/discover/beep/ | 1.23 s | 0.28 s |
| `chair-wood-squeak.wav` | A wooden chair creak | 1016, "Chair seat wood squeak" | https://mixkit.co/free-sound-effects/discover/chair/ | 0.65 s | 0.62 s |
| `footsteps-hard-floor-echo.wav` | Footsteps on a hard floor with some echo (stairwell feel) | 543, "Footsteps in a tunnel loop" | https://mixkit.co/free-sound-effects/discover/footsteps/ | 8.1 s | 0–7.9 s. The reverb suits a stairwell; for a dry room, use only a few steps. |
| `sliding-door-light-open.wav` | A light sliding door (balcony) | 1522, "Sliding wooden light door" | https://mixkit.co/free-sound-effects/discover/door/ | 2.25 s | 2.14 s, +14 dB (quiet source) |
| `sliding-door-wooden.wav` | A wooden sliding door | 188, "Wooden sliding door" | https://mixkit.co/free-sound-effects/discover/door/ | 2.77 s | 2.66 s |
| `door-creak-open.wav` | A creaky door opening (the roof door) | 195, "Creaky door open" | https://mixkit.co/free-sound-effects/discover/door/ | 2.68 s | 2.33 s |
| `rooftop-wind-ambience.wav` | Steady wind ambience | 2658, "Wind blowing ambience" | https://mixkit.co/free-sound-effects/discover/wind/ | 61.8 s | 5–25 s |
| `city-traffic-distant-ambience.wav` | Distant city-traffic background | 2930, "City traffic background ambience" | https://mixkit.co/free-sound-effects/discover/traffic/ | 67.2 s | 5–25 s. **Ear-check for voices and horn style.** |
| `road-traffic-ambience.wav` | Low morning road traffic | 2463, "Road traffic sound" | https://mixkit.co/free-sound-effects/discover/traffic/ | 66.2 s | 10–30 s, +13 dB (quiet source) |
| `car-horn-double.wav` | A car's double horn | 719, "Car double horn" | https://mixkit.co/free-sound-effects/discover/horn/ | 0.92 s | 0.80 s |
| `car-horn-small.wav` | A small car horn | 717, "Small car horn" | https://mixkit.co/free-sound-effects/discover/horn/ | 0.53 s | 0.37 s |
| `motorbike-pass-by.wav` | A motorbike passing | 2732, "Motorcycle hum passing by" | https://mixkit.co/free-sound-effects/discover/motorcycle/ | 7.36 s | 7.03 s |
| `clock-wall-tick-tock.wav` | A wall clock ticking | 1060, "Wall clock tick tock" | https://mixkit.co/free-sound-effects/discover/clock/ | 23.0 s | 0.2–10.2 s, +14 dB (quiet source) |
| `data-computing-blips.wav` | Fast computer data blips | 3122, "Technology computer calculations" | https://mixkit.co/free-sound-effects/discover/technology/ | 4.0 s | 1.83 s |
| `data-scanner-blips.wav` | Short scanner or data blips | 2847, "Data scaner" | https://mixkit.co/free-sound-effects/discover/data/ | 2.03 s | 1.05 s |
| `electric-hum-low-100hz.wav` | A low electrical buzz (peak around 100 Hz) | 910, "Electricity buzz" | https://mixkit.co/free-sound-effects/discover/electricity/ | 12.35 s | 0–11.9 s |
| `electric-hum-intense-overload.wav` | An intense, harsher electric hum (overload) | 2591, "Intense electricity hum" | https://mixkit.co/free-sound-effects/discover/electricity/ | 28.8 s | 1–11 s |
| `battery-low-double-beep.wav` | A double beep (battery-low warning) | 2868, "Double beep tone alert" | https://mixkit.co/free-sound-effects/discover/beep/ | 1.17 s | 0.45 s |
| `newspaper-page-turn.wav` | One big newspaper page turning | 1097, "Turning the newspaper big page" | https://mixkit.co/free-sound-effects/discover/newspaper/ | 9.41 s | 0.55–1.95 s |
| `newspaper-pages-turning.wav` | Several newspaper pages turning | 1097 (same) | same | 9.41 s | 0.5–9.0 s |
| `papers-rustle.wav` | Papers moved and rustled | 2379, "Papers being moved or wrinkling" | https://mixkit.co/free-sound-effects/discover/paper/ | 6.5 s | 0.6–5.6 s |
| `marker-line-squeak.wav` | A marker drawing a line (highlight) | 2998, "Pen marker line" | https://mixkit.co/free-sound-effects/discover/marker/ | 1.24 s | 0.36 s |
| `counter-ticking.wav` | A ticking number counter | 1053, "Ticking counter" | https://mixkit.co/free-sound-effects/discover/counter/ | 6.53 s | 6.48 s |
| `counter-ticking-electric.wav` | An electric ticking counter | 1054, "Electric ticking counter" | https://mixkit.co/free-sound-effects/discover/counter/ | 9.93 s | 9.09 s |
| `success-software-tone.wav` | A success tone | 2865, "Success software tone" | https://mixkit.co/free-sound-effects/discover/success/ | 1.62 s | Whole |
| `confirmation-tone.wav` | A confirmation tone | 2867, "Confirmation tone" | https://mixkit.co/free-sound-effects/discover/notification/ | 1.30 s | 1.21 s |
| `reconnect-chime-crystal.wav` | A bright, soft chime; a generic "Wi-Fi / data reconnected" | 3108, "Crystal chime" | https://mixkit.co/free-sound-effects/discover/chime/ | 2.0 s | 1.29 s |
| `whoosh-windy-transition.wav` | A windy whoosh transition | 1474, "Transition windy swoosh" | https://mixkit.co/free-sound-effects/discover/whoosh/ | 3.2 s | 2.88 s |
| `whoosh-fast-sweep.wav` | A small, fast sweep | 166, "Fast small sweep transition" | https://mixkit.co/free-sound-effects/discover/whoosh/ | 0.78 s | 0.71 s |
| `whoosh-quick-accent.wav` | A quick swoosh accent | 1464, "Quick swoosh accent" | https://mixkit.co/free-sound-effects/discover/whoosh/ | 1.10 s | 0.36 s |
| `whoosh-air-sweep.wav` | An air sweep | 168, "Fast air sweep transition" | https://mixkit.co/free-sound-effects/discover/whoosh/ | 0.86 s | 0.79 s |
| `bass-hit-short.wav` | A light bass impact | 2299, "Short bass hit" | https://mixkit.co/free-sound-effects/discover/bass/ | 1.10 s | 0.97 s |
| `sub-bass-knock-rise.wav` | A sub-bass knock | 2300, "Knocking sub bass" | https://mixkit.co/free-sound-effects/discover/bass/ | 3.0 s | Whole |
| `news-intro-boom.wav` | A news-style boom sting (for headline cards) | 1151, "Intro news sound" | https://mixkit.co/free-sound-effects/discover/news/ | 3.49 s | 2.50 s |
| `comic-hand-drum-tap.wav` | A small hand-drum tap (a tasteful comic accent) | 562, "Hand tribal drum" | https://mixkit.co/free-sound-effects/discover/drum/ | 1.12 s | 0.90 s |
| `comic-percussion-tap.wav` | A short percussion tap | 545, "Drum and percussion" | https://mixkit.co/free-sound-effects/discover/drum/ | 0.50 s | 0.49 s |
| `comic-marimba-lose.wav` | A falling marimba phrase ("oh no") | 2025, "Losing marimba" | https://mixkit.co/free-sound-effects/discover/marimba/ | 3.99 s | 3.70 s. **Borderline**: use it softly, or skip it if it feels meme-like. |
| `comic-pluck-up.wav` | A light pluck-up | 3150, "Pluck up item" | https://mixkit.co/free-sound-effects/discover/pluck/ | 2.0 s | 0.63 s |
| `signal-interference-glitch.wav` | Digital signal interference | 2548, "Digital signal interference" | https://mixkit.co/free-sound-effects/discover/glitch/ | 2.89 s | 2.79 s |
| `glitch-static-short.wav` | A short static glitch | 1457, "Glitch static" | https://mixkit.co/free-sound-effects/discover/glitch/ | 1.40 s | 0.61 s |
| `device-fail-glitch.wav` | A device failing / breaking glitch | 2939, "Futuristic device fail" | https://mixkit.co/free-sound-effects/discover/glitch/ | 3.61 s | 3.17 s |
| `electric-buzz-glitch.wav` | A short electric-buzz glitch | 2594, "Electric buzz glitch" | https://mixkit.co/free-sound-effects/discover/glitch/ | 1.02 s | 0.31 s |

### Existing sound effects that fit (not copied)

**Synthesized in this repo (no licence needed)**
- `remotion/public/sfx/`: `click.wav`, `pop.wav`, `tick.wav`, `whoosh.wav`, `swoosh.wav`, `hit.wav`, `chime.wav`, `ring.wav`, `callend.wav` (call ended), `scribble.wav`.
- `remotion/public/sfx/loadshedding/`: `switch-off.wav`, `power-up.wav`, `buzz.wav`, `spark.wav`, `heater-click.wav`, `vibrate.wav`, `wind.wav`, `fall.wav`.
- `remotion/public/sfx/silicon-valley/`: `counter.wav`, `data-hum.wav`, `error.wav`, `glitch.wav`, `thud.wav`, `horn.wav`.

**Mixkit (already logged in `exports/safe-nepal-footage-log.md`)**
- `remotion/public/sfx/safe-nepal/`: `city-night-ambience.wav`, `phone-message-pop.wav`, `phone-notification-soft.wav`, `phone-typing.wav`, `paper-page-turn.wav`, `paper-page-turn-big.wav`, `whoosh-cinematic.wav`, `whoosh-air-soft.wav`, `impact-deep-whoosh.wav`, `impact-soft-deep.wav`.

## Coverage by wanted item

| # | Item | Result |
| --- | --- | --- |
| 1 | Mobile / telecom towers (Nepal preferred) | **No Nepal tower video** on Pexels, and Pixabay was blocked. Nepal stills: `pokhara-hilltop-mobile-tower-antennas-2009.jpg` (a real Nepal mobile tower), `kathmandu-terrace-sunset-wires-rooftop-antenna-2024.jpg` (rooftop antennas in Kathmandu) and `nepal-telecom-building-sundhara-2025.jpg`. Foreign video: a rooftop tower (India), an antenna close-up (India), two dusk silhouettes (India) and two verticals (India, Vietnam). |
| 2 | Technicians, equipment, batteries, generators | A technician on a tower (Thailand), an aerial with a technician (unlocated), two technicians installing equipment (unlocated), and a **battery bank in a site shelter** (Saudi Arabia; vertical and wide). Router / switch LEDs. **No tower-site generator** and no rectifier cabinet found. |
| 3 | Smartphone use on a Kathmandu street; walking from the street into a lane | **No clip of a person using a phone in Kathmandu** found. Streets: a busy vertical street and the Indra Chowk crowd. Lanes: a fisheye inner-lane walk, a quiet Patan lane and the Boudha alley walk. |
| 4 | Dark room / power cut; phone loading | A phone with a **blank screen** in a candlelit room, for compositing a spinner or "no internet". Candle clips reused from loadshedding. No generic loading-spinner footage; that is better built in Remotion. |
| 5 | Rooftops with water tanks at dusk; evening skyline | Video: a rooftop terrace with water tanks (aerial), a daytime water-tank time-lapse and the Kathmandu dusk sun. Stills: two rooftop sunsets (2013), a terrace sunset (2024) and city lights at night. |
| 6 | Network / data visuals | Reused from silicon-valley (server racks, rack cables), plus the new router LEDs. All fibre-optic results on Pexels were CG / "digital art", so none were kept. |

## Rejected candidates

| Candidate | Reason |
| --- | --- |
| Pexels 13291408 "Clouds and Cell Tower" (Jammu) | Thin tower far away, slow time-lapse; weaker than the kept towers |
| Pexels 11777553 "Drone Footage of Cell Tower Against Sunset" | The tower is tiny against the sun until the last seconds |
| Pexels 10647773 "Cell Tower at Sunset" | The tower is small and lost in the landscape; the shot fades to dark |
| Pexels 31283204 "Cell Tower Against Blue Sky" (vertical) | The tower leaves the frame after 4 s; the rest is sky and a street lamp |
| Pexels 14875959 "Low Angle View of a Transmission Tower" | A thin broadcast mast with no antennas; doesn't read as a mobile tower |
| Pexels 34303139 "Telecom Tower Silhouette at Twilight with Palm Trees" | The palms read as tropical; very dark |
| Pexels 5595568 "Time-Lapse … Clouds … Sunset" | A broadcast mast, not a cell tower |
| Pexels 16668709 "A view of the city from a rooftop" | An Indian city pan; only a glimpse of a tower |
| Pexels 1856302 "Man On A Tower Working On Power Lines" | Same shoot as the kept 1856306; the worker is less clear |
| Pexels 11584533 "Workers with Lines by High Voltage Tower" (Thailand) | A guyed mast and a fall-arrest rope setup; mixed, not a mobile site |
| Pexels 38854078 "Telecom Tower Installation with Workers on Scaffolding" (New Zealand) | Close identifiable faces, traffic cones and a "Scaffolding" brand board |
| Pexels 28886877 "Technician Operating Electrical Control Panel" | Face partly visible; a factory panel, not telecom |
| Pexels 13550579 "Panel with Blinking Luminous Buttons" | Reads as a mixing desk, not network gear |
| Pexels 40326949 "Cozy Candlelit Evening with Smartphone" | Hijab and red-sofa styling; the phone is barely visible |
| Pexels 4201556 "A Smartphone In The Process Of Rebooting" | A real OS boot screen (brand UI) |
| Pexels 39918565 "Close-up of Router with LED Indicators" | Actually a display showing "bLUE", not a router |
| Pexels 36717013 "Elderly Man Engaged with Mobile Phone Outdoors" | A Bangladeshi shop with Bengali signs; a close identifiable face; phone repair, not data use |
| Pexels 39203976 "Bustling Marketplace in Kathmandu Alley" | Close faces at the end; similar to the kept street clips |
| Pexels 36032345 "Busy Street Scene in Kathmandu City" | Close faces of passers-by in red |
| Pexels 39384109 (prayer flags over rooftops), 34479482 (Kathmandu skyline), 36571472 (dawn aerial) | Duplicate the existing skyline clips. 36571472 looks like the Terai and is not stated as Kathmandu. |
| Pexels "fiber optic" results (32333921, 8817471, 39687794 and others) | All abstract / CG ("digital art", "animation") |
| Pexels flashlight results | Children reading under blankets, Halloween, horror styling |
| Pexels diesel-generator results | Trucks, trains and mechanics; no tower-site generator |
| Commons "Drive from Pokhara to Kathmandu-134…138, -19" (MMuzammils) | Satellite earth-station dishes behind a fence, not mobile towers |
| Commons "Kirati lady using cellphone… Tudhikhel 2009" | A 2009 feature phone (wrong era for 4G); an identifiable woman in festival costume |
| Commons "SunSet 1 KapilVastu.jpg" | Lumbini area, not Kathmandu; its thumbnail was blocked by 429 |
| Commons "Nepal Telecom Customer Head Office Kathmandu.jpg" | Not fetched; the Sundhara building photo covers the need |
| Mixkit 2981 office ambience | Contains voices |
| Mixkit 2876 "Funny fail low tone" | Meme-like |
| Mixkit 2132 "Low electricity humming" | Hissy (centroid about 12 kHz); 910 is cleaner |

## Licence notes

**Pexels Licence**
- Free for commercial use; editing is allowed; attribution is not required.
- Not allowed: showing identifiable people in a bad light, implying endorsement, or selling unaltered copies.

**Wikimedia Commons**
- CC BY and CC BY-SA require the author and the licence to be credited (credit lines above).
- CC BY-SA also asks that changes be indicated.

**Mixkit Sound Effects Free License** (read today at https://mixkit.co/license/modal/sfxFree/)
- Free in commercial and non-commercial projects.
- May be downloaded, copied, modified, distributed and publicly performed on any web or social media platform.
- No attribution is required.
- Not allowed: redistributing the files on their own (as stock, or in a tool or template), claiming them as your own, or registering them with a rights-management service such as Content ID.

## Flags for review

1. **No real Nepal tower video.** All tower and technician clips are foreign and have "not-nepal" in their names. Don't caption them as Nepal. Use them generically as "a mobile tower" in the explanation, or label them "प्रतीकात्मक दृश्य". The only real Nepal tower image is the 2009 Pokhara still, which is 768 px wide, so card size only.
2. `nepal-telecom-building-sundhara-2025.jpg` shows the **Nepal Telecom name and logo**. Use it only where the narration is about Nepal Telecom, with a neutral or factual caption. One passer-by is visible in profile.
3. **Identifiable faces.** Don't pair any of these with negative captions:
   - `technicians-installing-antenna-radio-tower-not-nepal.mp4`: profiles, backlit.
   - `kathmandu-busy-street-crowd-motorbikes-vertical.mp4`: tourists at medium distance; one car plate partly readable.
   - `boudha-alley-walk-toward-stupa-vertical.mp4`: a woman in yellow near the end.
4. The battery-bank clips are cut before the technician's face appears, and his head is covered.
5. `phone-blank-screen-candlelight-dark-room-vertical-not-nepal.mp4` has a blank phone screen. Any UI composited onto it must be generic (no brand UI). It needs a corner-pin, because the hand moves.
6. `router-ethernet-cables-leds-close-up-not-nepal.mp4`: the brand label is out of focus and unreadable. Check it at full size on a phone.
7. **Ear-check before use:**
   - `office-ambience-murmur-keys.wav`: the murmur may contain words.
   - `city-traffic-distant-ambience.wav` and `road-traffic-ambience.wav`: horns or voices may sound Western rather than South Asian.
   - `comic-marimba-lose.wav`: could read as meme-like.
8. `technician-climbing-cell-tower-aerial-thailand-not-nepal.mp4` is only 1280×720. Avoid full-screen vertical crops.
9. **Wide clips in the 1080×1920 frame need a crop or a card.** These are already vertical:
   - `cell-tower-sun-behind`
   - `communication-tower-low-angle`
   - `technician-battery-bank-cabinet`
   - `phone-blank-screen-candlelight`
   - `patan-narrow-street`
   - `boudha-alley`
   - `kathmandu-busy-street`
10. The Commons stills need an on-screen or caption credit (see the table).

## Gaps (not filled)

Footage:
- A tower or base-station video in Nepal: none on Pexels, and Pixabay was blocked.
- A diesel generator at a tower site.
- Rectifier or UPS cabinets with readable "48V" or rectifier labels.
- A person using a smartphone on a Kathmandu street (vertical).
- Someone walking from the street into a shop.
- A phone torch in a dark Nepali home. The Pexels flashlight results showed children or horror styling.
- A Kathmandu rooftop **at dusk** with water tanks, as video. The video rooftop clips are daytime; the dusk rooftops are stills only.

Sound:
- A chair roll. Only a wooden creak was found.
- Dry indoor footsteps, or dedicated stair footsteps. Only the echoey loop was found.
- A specifically Asian city-traffic ambience. The existing `safe-nepal/city-night-ambience.wav` is also generic.

A second Pexels search batch was planned for these gaps:
- Queries: rooftop antenna, base station, cell site, generator, inverter battery, phone torch, dark-room phone, Kathmandu terrace, dusk and city lights, water tank, Nepal street phone, Nepali man, Nepal shop, router.
- It was stopped by a Cloudflare challenge and not retried (see Hosts).
- Sourcing then ended at the coordinator's request.

## Hosts

**`www.pexels.com`**
- Returns 403 to plain requests. It worked through headless Chrome, with results read from the page's `__NEXT_DATA__` and a 25 s gap between searches.
- After 35 searches, Cloudflare showed a challenge page for about 45 minutes. The remaining searches were dropped.

**`videos.pexels.com`**
- Downloads worked directly.

**`pixabay.com`**
- One check returned 403 with a Cloudflare "Just a moment…" page, so it was skipped as the brief asks.
- No Pixabay media was used.

**`commons.wikimedia.org`**
- The API often returned 429; requests were retried with backoff.
- These guessed Nepal telecom categories were empty: "Telecommunication towers in Nepal", "Nepal Telecom", "Mobile phone masts in Nepal", "Communication towers in Nepal".
- The tower photo came from "Telecommunications in Nepal".

**`upload.wikimedia.org`**
- Originals returned 429, so 1280 px thumbnail renditions were used.

**`mixkit.co`, `assets.mixkit.co`**
- Discover and category pages, download modals and WAV files all worked.

**Not used:** `coverr.co`, `api.pexels.com`.

**Cleanup:** raw downloads (`remotion/public/footage/internet-4g/raw/`) were deleted.
