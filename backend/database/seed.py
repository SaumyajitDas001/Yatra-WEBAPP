"""
Yatra — Expanded Database Seed Script
120+ places, 32 hotels, 24 restaurants, 16 transport options across 9 regions.

Regions: Darjeeling, Sikkim (Gangtok), Kalimpong, Dooars, North Bengal (Lava/Loleygaon/Rishop),
         Siliguri, Samsing, Hidden Gems (Lepchajagat/Chatakpur/Tinchuley/Takdah)

Categories: tourist_spot, viewpoint, monastery, lake, trek, market, cafe, restaurant,
            hotel, waterfall, park, museum
"""

import uuid
from models.database import SessionLocal, Region, Place, Hotel, Restaurant, TravelCost

def _uid():
    return str(uuid.uuid4())

def _img(name):
    return f"https://picsum.photos/seed/{name}/800/600"


def seed_database():
    db = SessionLocal()
    if db.query(Region).count() > 0:
        db.close()
        return

    # ╔═══════════════════════════════════════════════════════════╗
    # ║  REGIONS (9)                                             ║
    # ╚═══════════════════════════════════════════════════════════╝

    darj = Region(id=_uid(), name="Darjeeling",
        description="The Queen of the Hills — tea gardens, Kanchenjunga views, and colonial charm at 6,700 ft.",
        image_url=_img("darjeeling"), latitude=27.0360, longitude=88.2627)

    sikk = Region(id=_uid(), name="Sikkim",
        description="Pristine Himalayan state with monasteries, glacial lakes, and breathtaking mountain passes.",
        image_url=_img("sikkim"), latitude=27.3389, longitude=88.6065)

    kali = Region(id=_uid(), name="Kalimpong",
        description="Quiet hill town famous for flower nurseries, Tibetan monasteries, and panoramic views.",
        image_url=_img("kalimpong"), latitude=27.0660, longitude=88.4695)

    door = Region(id=_uid(), name="Dooars",
        description="Gateway to Bhutan — lush tea gardens, dense forests, and incredible wildlife safaris.",
        image_url=_img("dooars"), latitude=26.7271, longitude=88.9520)

    nbgl = Region(id=_uid(), name="North Bengal",
        description="Lava, Loleygaon, Rishop — hidden hamlets, pine forests, and mountain villages above the clouds.",
        image_url=_img("northbengal"), latitude=27.0500, longitude=88.6700)

    sili = Region(id=_uid(), name="Siliguri",
        description="Gateway city to the hills — vibrant markets, food culture, and transit hub for North Bengal.",
        image_url=_img("siliguri"), latitude=26.7271, longitude=88.3953)

    sams = Region(id=_uid(), name="Samsing",
        description="Offbeat tea garden paradise near Dooars with waterfalls, forests, and serene mountain trails.",
        image_url=_img("samsing"), latitude=26.9500, longitude=88.7200)

    hidg = Region(id=_uid(), name="Hidden Gems",
        description="Lepchajagat, Chatakpur, Tinchuley, Takdah — serene offbeat villages with zero crowds.",
        image_url=_img("hiddenspots"), latitude=27.0200, longitude=88.3000)

    pell = Region(id=_uid(), name="Pelling",
        description="Western Sikkim gem — Kanchenjunga views, ancient monasteries, and the famous Skywalk.",
        image_url=_img("pelling"), latitude=27.3000, longitude=88.2380)

    for r in [darj, sikk, kali, door, nbgl, sili, sams, hidg, pell]:
        db.add(r)
    db.flush()

    # ╔═══════════════════════════════════════════════════════════╗
    # ║  HELPER                                                  ║
    # ╚═══════════════════════════════════════════════════════════╝

    def P(rid, name, cat, desc, lat, lon, rating, mins, daypart, alt, fee, gem=False):
        return Place(id=_uid(), region_id=rid, name=name, category=cat, description=desc,
                     image_url=_img(name.lower().replace(" ","").replace("'","")),
                     latitude=lat, longitude=lon, rating=rating, avg_visit_minutes=mins,
                     recommended_day_part=daypart, altitude_meters=alt, entry_fee_inr=fee, is_hidden_gem=gem)

    # ╔═══════════════════════════════════════════════════════════╗
    # ║  DARJEELING — 25 places                                  ║
    # ╚═══════════════════════════════════════════════════════════╝

    d = darj.id
    darj_places = [
        P(d,"Tiger Hill","viewpoint","Famous sunrise point with panoramic views of Kanchenjunga and Everest on clear days.",26.9975,88.2750,4.7,90,"morning",2590,30),
        P(d,"Batasia Loop","viewpoint","Spiraling railway loop with war memorial and stunning mountain panorama.",27.0173,88.2530,4.5,45,"morning",2438,20),
        P(d,"Peace Pagoda","monastery","Japanese Buddhist temple with serene gardens and Kanchenjunga views.",27.0380,88.2480,4.6,60,"afternoon",2128,0),
        P(d,"Mall Road (Chowrasta)","market","The heart of Darjeeling — bustling pedestrian promenade with shops and views.",27.0410,88.2680,4.4,120,"afternoon",2134,0),
        P(d,"Darjeeling Himalayan Railway","tourist_spot","UNESCO World Heritage toy train — a charming ride through the misty hills.",27.0460,88.2620,4.8,120,"morning",2200,100),
        P(d,"Happy Valley Tea Estate","tourist_spot","One of the oldest tea estates — walk through emerald gardens and watch tea processing.",27.0350,88.2550,4.5,90,"morning",2100,100),
        P(d,"Observatory Hill","viewpoint","Sacred hilltop with a small temple and sweeping valley views.",27.0430,88.2680,4.3,45,"evening",2200,0,True),
        P(d,"Padmaja Naidu Zoo","park","Home to rare red pandas and snow leopards — highest altitude zoo in India.",27.0480,88.2590,4.4,120,"afternoon",2134,60),
        P(d,"Rock Garden","park","Terraced garden with waterfalls carved into the hillside.",27.0270,88.2780,4.2,60,"afternoon",1980,30),
        P(d,"Himalayan Mountaineering Institute","museum","Museum dedicated to mountaineering history with Tenzing Norgay exhibits.",27.0475,88.2595,4.5,90,"morning",2134,50),
        P(d,"Darjeeling Ropeway","tourist_spot","Cable car ride offering aerial views of tea gardens and the Teesta valley.",27.0385,88.2555,4.3,30,"afternoon",2100,250),
        P(d,"Lloyd Botanical Garden","park","Peaceful 40-acre garden with rare Himalayan orchids and alpine plants.",27.0395,88.2610,4.2,60,"morning",2100,10),
        P(d,"Sandakphu Trek Base","trek","Starting point for the legendary trek to the highest peak in West Bengal at 3,636m.",27.1050,88.0020,4.9,480,"morning",3636,50,True),
        P(d,"Japanese Temple","monastery","Serene Nipponzan Myohoji temple with a beautiful Peace Pagoda.",27.0382,88.2478,4.3,40,"afternoon",2130,0),
        P(d,"Ghum Monastery","monastery","Yiga Choeling — oldest Tibetan Buddhist monastery in Darjeeling, built in 1850.",27.0120,88.2520,4.5,45,"morning",2258,0),
        P(d,"Tenzing Rock","trek","Natural rock face used for mountaineering practice, named after Tenzing Norgay.",27.0330,88.2560,4.1,30,"afternoon",2050,0),
        P(d,"St. Andrew's Church","tourist_spot","Gothic-style heritage church from 1843 with stunning stained glass windows.",27.0425,88.2660,4.0,30,"anytime",2134,0),
        P(d,"Keventer's Terrace","cafe","Iconic hilltop cafe with panoramic views — famous for breakfast and milkshakes.",27.0408,88.2682,4.4,60,"morning",2134,0),
        P(d,"Glenary's Bakery","cafe","Colonial-era bakery with valley views — legendary pastries and multi-floor dining.",27.0415,88.2675,4.3,60,"morning",2134,0),
        P(d,"Darjeeling Mall Market","market","Local bazaar around Chowrasta selling woollens, handicrafts, and Darjeeling tea.",27.0412,88.2678,4.2,90,"afternoon",2134,0),
        P(d,"Singalila Ridge","viewpoint","Stunning ridge trail with views of four of the five highest peaks in the world.",27.0900,88.0500,4.8,240,"morning",3200,0,True),
        P(d,"Rangeet Valley Ropeway","tourist_spot","Scenic cable car crossing the deep Rangeet valley — thrilling views.",27.0300,88.2700,4.1,30,"afternoon",1800,200),
        P(d,"Bengal Natural History Museum","museum","Small but fascinating collection of Himalayan fauna and geological specimens.",27.0470,88.2585,4.0,45,"afternoon",2134,20),
        P(d,"Bhutia Busty Monastery","monastery","Colorful monastery with rare Buddhist manuscripts and Kanchenjunga backdrop.",27.0400,88.2640,4.2,40,"afternoon",2100,0,True),
        P(d,"Ging Tea Estate","tourist_spot","Organic tea garden with factory tours — quieter alternative to Happy Valley.",27.0280,88.2450,4.3,75,"morning",1950,50,True),
    ]

    # ╔═══════════════════════════════════════════════════════════╗
    # ║  SIKKIM (GANGTOK) — 20 places                            ║
    # ╚═══════════════════════════════════════════════════════════╝

    s = sikk.id
    sikk_places = [
        P(s,"MG Marg","market","Gangtok's vibrant pedestrian boulevard — shops, cafes, and mountain vibes.",27.3314,88.6138,4.6,120,"evening",1650,0),
        P(s,"Rumtek Monastery","monastery","Largest monastery in Sikkim — seat of the Karmapa with stunning architecture.",27.2886,88.6527,4.7,90,"morning",1550,20),
        P(s,"Tsomgo Lake","lake","Sacred glacial lake at 12,310 ft — frozen in winter, turquoise in summer.",27.3725,88.7650,4.8,90,"morning",3753,200),
        P(s,"Nathula Pass","viewpoint","Indo-China border pass at 14,140 ft — snow-covered and deeply moving.",27.3868,88.8300,4.9,60,"morning",4310,200),
        P(s,"Tashi Viewpoint","viewpoint","Panoramic viewpoint for Kanchenjunga — magical at sunrise.",27.3520,88.5980,4.5,45,"morning",1800,0),
        P(s,"Enchey Monastery","monastery","200-year-old monastery perched on a hilltop with panoramic Gangtok views.",27.3450,88.6140,4.3,45,"afternoon",1840,0,True),
        P(s,"Namchi Char Dham","tourist_spot","Grand pilgrimage replica complex with massive 87-foot Shiva statue.",27.1660,88.3670,4.4,120,"afternoon",1675,50),
        P(s,"Gangtok Ropeway","tourist_spot","Cable car with aerial views of Gangtok city and surrounding mountains.",27.3300,88.6100,4.2,30,"afternoon",1700,250),
        P(s,"Hanuman Tok","viewpoint","Sacred hilltop temple with the best Kanchenjunga views in Gangtok.",27.3520,88.6120,4.5,40,"morning",2195,0),
        P(s,"Ganesh Tok","viewpoint","Small Ganesh temple at a stunning vantage point overlooking the city.",27.3480,88.6110,4.3,30,"morning",2100,0),
        P(s,"Do Drul Chorten","monastery","Giant Buddhist stupa surrounded by 108 prayer wheels.",27.3380,88.6080,4.4,40,"afternoon",1750,0),
        P(s,"Namgyal Institute of Tibetology","museum","Research centre and museum with rare Tibetan manuscripts and artifacts.",27.3360,88.6060,4.3,60,"afternoon",1750,20),
        P(s,"Flower Exhibition Centre","park","Stunning orchid and flower collection — 400+ species of orchids.",27.3340,88.6140,4.2,45,"morning",1650,30),
        P(s,"Ban Jhakri Falls","waterfall","Stunning 100-ft waterfall set in a landscaped park with tribal sculptures.",27.3150,88.5950,4.3,60,"afternoon",1500,50),
        P(s,"Baba Harbhajan Singh Temple","tourist_spot","Memorial temple for an army soldier believed to guard the border in spirit.",27.3900,88.8200,4.4,45,"morning",4200,0),
        P(s,"Seven Sisters Waterfall","waterfall","Spectacular seven-tiered waterfall visible from the highway to Lachung.",27.4500,88.5800,4.5,30,"anytime",2200,0),
        P(s,"Baker's Cafe Gangtok","cafe","Cozy hilltop cafe with stunning valley views and great coffee.",27.3320,88.6145,4.4,60,"afternoon",1650,0,True),
        P(s,"Lall Market","market","Gangtok's local bazaar — spices, fermented foods, and Sikkimese handicrafts.",27.3290,88.6130,4.1,60,"morning",1620,0),
        P(s,"Saramsa Garden","park","Sprawling botanical garden with diverse Himalayan flora and walking trails.",27.2900,88.6200,4.0,60,"morning",1400,20),
        P(s,"Kyongnosla Alpine Sanctuary","trek","High-altitude sanctuary with rare rhododendrons and red panda habitat.",27.3700,88.7800,4.6,180,"morning",3500,100,True),
    ]

    # ╔═══════════════════════════════════════════════════════════╗
    # ║  KALIMPONG — 12 places                                   ║
    # ╚═══════════════════════════════════════════════════════════╝

    k = kali.id
    kali_places = [
        P(k,"Durpin Dara Hill","viewpoint","Panoramic hilltop with views of Teesta valley and Kanchenjunga range.",27.0580,88.4630,4.5,60,"morning",1372,0),
        P(k,"Deolo Hill","viewpoint","Highest point in Kalimpong — paragliding and incredible 360° views.",27.0740,88.4750,4.6,90,"morning",1704,20),
        P(k,"Zang Dhok Palri Monastery","monastery","Beautiful Tibetan monastery atop Durpin Hill with ornate interiors.",27.0570,88.4620,4.4,45,"afternoon",1372,0),
        P(k,"Kalimpong Flower Market","market","Vibrant nursery market — orchids, cacti, and rare Himalayan flowers.",27.0650,88.4690,4.3,60,"morning",1250,0),
        P(k,"Morgan House","museum","Historic British-era heritage bungalow — now a tourist lodge with colonial charm.",27.0620,88.4660,4.1,45,"afternoon",1300,10,True),
        P(k,"Teesta River Viewpoint","viewpoint","Scenic viewpoint overlooking the winding Teesta river valley.",27.0500,88.4580,4.2,30,"evening",1200,0,True),
        P(k,"Cactus Nursery","park","Famous Pine View Nursery with over 1,500 species of cacti.",27.0640,88.4700,4.3,45,"morning",1280,20),
        P(k,"Kalimpong Science Centre","museum","Interactive science museum with planetarium and earthquake simulator.",27.0660,88.4710,4.0,60,"afternoon",1260,30),
        P(k,"Tharpa Choeling Monastery","monastery","Gelugpa monastery with impressive Tibetan Buddhist artwork.",27.0600,88.4650,4.2,40,"afternoon",1320,0),
        P(k,"Dr. Graham's Homes","tourist_spot","Historic hillside school founded in 1900 with beautiful campus views.",27.0700,88.4720,4.1,45,"morning",1400,0),
        P(k,"Mangal Dham","tourist_spot","Grand Krishna temple complex with colorful architecture.",27.0630,88.4680,4.0,30,"afternoon",1280,0),
        P(k,"Pine View Nursery","park","Sprawling hillside nursery famous for orchids and gladioli exports.",27.0645,88.4705,4.2,40,"morning",1270,10),
    ]

    # ╔═══════════════════════════════════════════════════════════╗
    # ║  DOOARS — 12 places                                      ║
    # ╚═══════════════════════════════════════════════════════════╝

    dr = door.id
    door_places = [
        P(dr,"Jaldapara National Park","park","Largest population of Indian one-horned rhino in West Bengal. Elephant safaris.",26.6600,89.2200,4.7,240,"morning",61,100),
        P(dr,"Gorumara National Park","park","Dense sal forest with elephant herds, bison, and river watchtowers.",26.7100,88.8000,4.6,240,"morning",75,100),
        P(dr,"Chapramari Wildlife Sanctuary","park","Quiet sanctuary with elephant corridors and rich birdlife.",26.8950,88.7800,4.3,180,"morning",100,50,True),
        P(dr,"Murti River","tourist_spot","Crystal clear river — perfect for riverside camping and picnics.",26.8900,88.7600,4.4,120,"afternoon",90,0),
        P(dr,"Jhalong","viewpoint","Indo-Bhutan border village with stunning Jaldhaka river views.",26.9800,89.3200,4.5,90,"morning",250,0,True),
        P(dr,"Bindu","viewpoint","Last Indian village before Bhutan — confluence of Jaldhaka and Bindu rivers.",27.0100,89.3500,4.6,60,"morning",350,0,True),
        P(dr,"Buxa Tiger Reserve","park","Historic fort and tiger reserve with trekking trails through dense forest.",26.7000,89.5000,4.5,300,"morning",200,50),
        P(dr,"Jayanti","tourist_spot","Border village near Buxa with riverside camping and elephant sightings.",26.7200,89.5200,4.3,120,"afternoon",180,0,True),
        P(dr,"Chilapata Forest","trek","Ancient forest with ruins of a Nal dynasty fort — guided nature walks.",26.7500,89.2500,4.4,180,"morning",100,30),
        P(dr,"Totopara","tourist_spot","Remote village of the Toto tribe — one of India's rarest indigenous communities.",26.8000,89.3000,4.2,120,"morning",200,0,True),
        P(dr,"Mendabari Watchtower","viewpoint","Forest watchtower for spotting rhinos, elephants, and gaur at dawn.",26.7050,88.7950,4.4,90,"morning",80,20),
        P(dr,"Rocky Island","tourist_spot","Scenic river island on the Murti — popular picnic and camping spot.",26.8850,88.7550,4.1,90,"afternoon",85,0),
    ]

    # ╔═══════════════════════════════════════════════════════════╗
    # ║  NORTH BENGAL (Lava/Loleygaon/Rishop) — 10 places       ║
    # ╚═══════════════════════════════════════════════════════════╝

    n = nbgl.id
    nbgl_places = [
        P(n,"Lava","tourist_spot","Quiet mountain village in dense pine and rhododendron forests at 7,016 ft.",27.0860,88.6620,4.5,180,"anytime",2138,0),
        P(n,"Loleygaon","viewpoint","Canopy walk through ancient forests and stunning Kanchenjunga views.",27.0200,88.7200,4.6,180,"morning",1675,20),
        P(n,"Rishop","viewpoint","Tiny hamlet above the clouds — one of the best sunrise spots in Bengal.",27.0700,88.6700,4.7,120,"morning",2591,0,True),
        P(n,"Kolakham","viewpoint","Remote village with Neora Valley views and incredible birding.",27.0900,88.6800,4.5,180,"morning",1980,0,True),
        P(n,"Neora Valley National Park","trek","Pristine biodiversity hotspot — red panda habitat with dense bamboo trails.",27.0800,88.7000,4.8,360,"morning",2000,100),
        P(n,"Lava Monastery","monastery","Kagyu monastery with panoramic mountain views from its terrace.",27.0865,88.6625,4.3,40,"afternoon",2140,0),
        P(n,"Changey Waterfall","waterfall","Hidden waterfall near Lava accessible via a short forest trail.",27.0830,88.6580,4.2,60,"afternoon",2000,0,True),
        P(n,"Rishop Sunrise Point","viewpoint","The premier Kanchenjunga sunrise viewpoint — arrive before dawn.",27.0710,88.6710,4.8,60,"morning",2600,0,True),
        P(n,"Loleygaon Canopy Walk","trek","Hanging rope bridge through the forest canopy — thrilling experience.",27.0210,88.7210,4.5,45,"morning",1680,30),
        P(n,"Tiffin Dara","viewpoint","Scenic hilltop picnic point between Lava and Loleygaon.",27.0500,88.6900,4.3,45,"afternoon",1900,0,True),
    ]

    # ╔═══════════════════════════════════════════════════════════╗
    # ║  SILIGURI — 8 places                                     ║
    # ╚═══════════════════════════════════════════════════════════╝

    si = sili.id
    sili_places = [
        P(si,"Hong Kong Market","market","Massive bargain market for electronics, clothes, and accessories.",26.7120,88.4250,4.2,120,"afternoon",122,0),
        P(si,"Mahananda Wildlife Sanctuary","park","Forest sanctuary at the foothills with leopards, elephants, and birds.",26.7800,88.4300,4.3,180,"morning",200,30),
        P(si,"ISKCON Temple Siliguri","tourist_spot","Beautiful Krishna temple with peaceful gardens and evening aarti.",26.7150,88.4100,4.1,45,"evening",125,0),
        P(si,"Salugara Monastery","monastery","Tibetan Buddhist monastery with a huge stupa visible from miles away.",26.7350,88.4050,4.2,40,"afternoon",130,0),
        P(si,"North Bengal Science Centre","museum","Interactive science museum with 3D theatre and fun exhibits for families.",26.7200,88.4150,4.0,90,"afternoon",125,40),
        P(si,"Surya Sen Park","park","Pleasant urban park with boating lake and children's play area.",26.7180,88.4200,4.0,60,"evening",122,10),
        P(si,"Bidhan Market","market","Siliguri's oldest and busiest market — local food, spices, and textiles.",26.7100,88.4230,4.1,90,"morning",120,0),
        P(si,"Coronation Bridge","viewpoint","Historic suspension bridge over Teesta River connecting Bengal to the hills.",26.8900,88.4800,4.3,20,"anytime",150,0),
    ]

    # ╔═══════════════════════════════════════════════════════════╗
    # ║  SAMSING — 6 places                                      ║
    # ╚═══════════════════════════════════════════════════════════╝

    sm = sams.id
    sams_places = [
        P(sm,"Samsing Tea Garden","tourist_spot","Endless rolling tea gardens with misty mountain backdrop.",26.9500,88.7200,4.5,90,"morning",900,0),
        P(sm,"Suntalekhola","tourist_spot","Riverside hamlet perfect for camping beside crystal mountain streams.",26.9600,88.7300,4.4,120,"afternoon",950,0,True),
        P(sm,"Rocky Island Samsing","tourist_spot","Natural rocky riverbed — ideal for picnics and photography.",26.9450,88.7150,4.3,90,"afternoon",880,0),
        P(sm,"Samsing Viewpoint","viewpoint","Hilltop overlooking the vast Dooars plains from above the tea gardens.",26.9550,88.7250,4.4,45,"morning",1000,0),
        P(sm,"Tinchuley View","viewpoint","Panoramic viewpoint en route from Samsing with Kanchenjunga on clear days.",26.9700,88.7100,4.5,30,"morning",1200,0,True),
        P(sm,"Samsing Orange Garden","tourist_spot","Hillside orange orchards — seasonal fruit picking November to January.",26.9480,88.7180,4.1,45,"afternoon",900,0),
    ]

    # ╔═══════════════════════════════════════════════════════════╗
    # ║  HIDDEN GEMS — 12 places                                 ║
    # ╚═══════════════════════════════════════════════════════════╝

    h = hidg.id
    hidg_places = [
        P(h,"Lepchajagat","tourist_spot","Dense fog-wrapped forest village — birding paradise and total silence.",27.0200,88.2800,4.6,180,"anytime",2000,0,True),
        P(h,"Chatakpur","viewpoint","Eco-village with tree houses and spectacular dawn Kanchenjunga views.",27.0050,88.2650,4.7,180,"morning",2100,0,True),
        P(h,"Tinchuley","tourist_spot","Organic farm village with orange orchards and homestay culture.",27.0350,88.3200,4.5,180,"anytime",1800,0,True),
        P(h,"Takdah","tourist_spot","Colonial-era orchid centre surrounded by dense forests and tea gardens.",27.0250,88.3500,4.3,120,"morning",1580,0,True),
        P(h,"Lamahatta","viewpoint","Eco-park village with pine forests, deer park, and Kanchenjunga views.",27.0150,88.3100,4.4,90,"morning",1768,10,True),
        P(h,"Ahaldara","viewpoint","Secret viewpoint overlooking the Teesta valley — zero tourists.",27.0100,88.2900,4.5,60,"morning",1900,0,True),
        P(h,"Tonglu","trek","First overnight halt on the Sandakphu trek — 360° Himalayan panorama.",27.0600,88.0800,4.6,300,"morning",3070,30,True),
        P(h,"Jorepokhri","lake","Small sacred lake at the Sandakphu trail — habitat of the Himalayan newt.",27.0400,88.1000,4.3,45,"morning",2590,10,True),
        P(h,"Maneybhanjyang","tourist_spot","Gateway village to Sandakphu — Land Rover rides and Nepali culture.",27.0500,88.0600,4.2,60,"morning",2150,0),
        P(h,"Pokhari Village","tourist_spot","Tiny hamlet known for its small lake and offbeat forest walks.",27.0300,88.2950,4.1,90,"afternoon",1850,0,True),
        P(h,"Ramdhura","viewpoint","Emerging offbeat village with stunning valley views and cherry blossoms.",27.0280,88.3400,4.4,120,"morning",1700,0,True),
        P(h,"Delo Hill Garden","park","Beautifully maintained hilltop garden with panoramic views all around.",27.0680,88.4740,4.3,45,"afternoon",1700,15,True),
    ]

    # ╔═══════════════════════════════════════════════════════════╗
    # ║  PELLING — 10 places                                     ║
    # ╚═══════════════════════════════════════════════════════════╝

    pl = pell.id
    pell_places = [
        P(pl,"Pelling Skywalk","viewpoint","Glass-floor skywalk with dramatic Kanchenjunga panorama at 7,200 ft.",27.3007,88.2370,4.6,45,"morning",2150,100),
        P(pl,"Pemayangtse Monastery","monastery","One of the oldest Nyingma monasteries in Sikkim — exquisite wooden sculpture.",27.3050,88.2300,4.7,60,"morning",2085,20),
        P(pl,"Rabdentse Ruins","tourist_spot","Ruins of the second capital of Sikkim — evocative hilltop with views.",27.3040,88.2280,4.4,45,"afternoon",2000,10),
        P(pl,"Kanchenjunga Waterfalls","waterfall","Multi-tiered waterfall surrounded by dense forest on the Pelling highway.",27.2900,88.2450,4.3,30,"afternoon",1800,20),
        P(pl,"Khecheopalri Lake","lake","Sacred wish-fulfilling lake where not a single leaf floats on the surface.",27.3200,88.2100,4.5,60,"morning",1700,0),
        P(pl,"Sangachoeling Monastery","monastery","One of the oldest monasteries in Sikkim — reached via a steep forest trail.",27.3060,88.2290,4.4,75,"morning",2100,0,True),
        P(pl,"Rimbi Waterfalls","waterfall","Scenic waterfall near Pelling — popular bathing and picnic spot.",27.2950,88.2400,4.2,45,"afternoon",1750,10),
        P(pl,"Darap Village","tourist_spot","Limbu ethnic village known for traditional farming and cultural walks.",27.2800,88.2500,4.3,90,"morning",1600,0,True),
        P(pl,"Singshore Bridge","viewpoint","Second highest suspension bridge in Asia — dramatic gorge crossing.",27.2700,88.2600,4.4,20,"anytime",1800,0),
        P(pl,"Helipad Viewpoint Pelling","viewpoint","Open helipad ground with unobstructed 180° Kanchenjunga panorama.",27.3010,88.2360,4.5,30,"morning",2150,0),
    ]

    all_places = darj_places + sikk_places + kali_places + door_places + nbgl_places + sili_places + sams_places + hidg_places + pell_places
    for p in all_places:
        db.add(p)
    db.flush()

    # ╔═══════════════════════════════════════════════════════════╗
    # ║  HOTELS — 32 hotels                                      ║
    # ╚═══════════════════════════════════════════════════════════╝

    def H(rid, name, cat, price, rating, lat, lon, amenities):
        return Hotel(id=_uid(), region_id=rid, name=name, category=cat, price_per_night_inr=price,
                     rating=rating, latitude=lat, longitude=lon, amenities=amenities,
                     image_url=_img(name.lower().replace(" ","").replace("'","")))

    hotels = [
        # Darjeeling (5)
        H(d,"Windamere Hotel","luxury",8500,4.6,27.0420,88.2670,["wifi","restaurant","heritage","garden","room_service"]),
        H(d,"Cedar Inn","mid_range",3500,4.3,27.0400,88.2650,["wifi","restaurant","heating","parking"]),
        H(d,"Andy's Hostel","budget",800,4.1,27.0380,88.2690,["wifi","common_kitchen","lockers"]),
        H(d,"Mayfair Darjeeling","luxury",12000,4.7,27.0435,88.2665,["wifi","spa","restaurant","pool","gym","bar"]),
        H(d,"Sinclairs Darjeeling","mid_range",5500,4.4,27.0390,88.2640,["wifi","restaurant","room_service","parking"]),
        # Sikkim (5)
        H(s,"Mayfair Gangtok","luxury",9500,4.7,27.3340,88.6120,["wifi","spa","restaurant","pool","gym","bar"]),
        H(s,"Hotel Sonam Delek","mid_range",4000,4.2,27.3310,88.6130,["wifi","restaurant","heating","room_service"]),
        H(s,"Tagalong Backpackers","budget",700,4.3,27.3300,88.6150,["wifi","common_area","breakfast"]),
        H(s,"The Elgin Nor-Khill","luxury",11000,4.6,27.3330,88.6110,["wifi","heritage","restaurant","spa","garden"]),
        H(s,"Hotel Tashi Delek","mid_range",3800,4.1,27.3295,88.6135,["wifi","restaurant","parking"]),
        # Kalimpong (3)
        H(k,"Holumba Haven","mid_range",3200,4.4,27.0640,88.4680,["wifi","garden","restaurant","fireplace"]),
        H(k,"Orchid Retreat","budget",1200,4.0,27.0670,88.4700,["wifi","parking","breakfast"]),
        H(k,"Mayfair Himalayan Spa Resort","luxury",8000,4.5,27.0610,88.4640,["wifi","spa","pool","restaurant","gym"]),
        # Dooars (4)
        H(dr,"Jaldapara Tourist Lodge","mid_range",2500,4.1,26.6620,89.2220,["restaurant","parking","safari_desk"]),
        H(dr,"Gorumara Jungle Camp","budget",1500,4.2,26.7120,88.8020,["campfire","guides","meals_included"]),
        H(dr,"Riverwood Forest Retreat","luxury",7000,4.5,26.8850,88.7550,["wifi","restaurant","safari","bonfire","spa"]),
        H(dr,"Murti River Camp","budget",1000,4.0,26.8910,88.7610,["tents","meals","riverside"]),
        # North Bengal (4)
        H(n,"Nature Nest Lava","mid_range",2800,4.3,27.0870,88.6630,["wifi","fireplace","mountain_view","meals"]),
        H(n,"Rishop Homestay","budget",900,4.5,27.0710,88.6710,["home_cooked_meals","mountain_view","blankets"]),
        H(n,"Loleygaon Forest Retreat","mid_range",3000,4.2,27.0210,88.7210,["meals","forest_view","bonfire"]),
        H(n,"Kolakham Eco Lodge","budget",1200,4.3,27.0910,88.6810,["meals","birding_guide","mountain_view"]),
        # Siliguri (3)
        H(si,"Hotel Sinclairs Siliguri","luxury",6000,4.3,26.7180,88.4180,["wifi","restaurant","pool","parking","gym"]),
        H(si,"Hotel Chanchal Continental","mid_range",2200,4.0,26.7140,88.4220,["wifi","restaurant","parking"]),
        H(si,"Backpacker's Nest Siliguri","budget",600,3.9,26.7160,88.4240,["wifi","dorm","common_kitchen"]),
        # Samsing (2)
        H(sm,"Samsing Jungle Lodge","mid_range",2500,4.2,26.9510,88.7210,["meals","forest_view","guides"]),
        H(sm,"Suntalekhola Camp","budget",800,4.1,26.9610,88.7310,["tents","campfire","riverside"]),
        # Hidden Gems (3)
        H(h,"Chatakpur Tree House","mid_range",2800,4.6,27.0060,88.2660,["treehouse","mountain_view","meals","bonfire"]),
        H(h,"Lepchajagat Forest Bungalow","budget",1500,4.4,27.0210,88.2810,["forest_view","fireplace","meals"]),
        H(h,"Tinchuley Homestay","budget",1000,4.3,27.0360,88.3210,["home_cooked_meals","organic_farm","mountain_view"]),
        # Pelling (3)
        H(pl,"The Elgin Mount Pandim","luxury",9000,4.6,27.3020,88.2370,["wifi","spa","restaurant","kanchenjunga_view","garden"]),
        H(pl,"Hotel Garuda Pelling","mid_range",3500,4.2,27.3005,88.2365,["wifi","restaurant","mountain_view"]),
        H(pl,"Pelling Backpackers","budget",900,4.1,27.2990,88.2380,["wifi","common_area","breakfast"]),
    ]

    for ht in hotels:
        db.add(ht)
    db.flush()

    # ╔═══════════════════════════════════════════════════════════╗
    # ║  RESTAURANTS & CAFES — 24                                ║
    # ╚═══════════════════════════════════════════════════════════╝

    def R(rid, name, cuisine, cost, rating, lat, lon):
        return Restaurant(id=_uid(), region_id=rid, name=name, cuisine=cuisine, avg_cost_inr=cost,
                          rating=rating, latitude=lat, longitude=lon,
                          image_url=_img(name.lower().replace(" ","").replace("'","")))

    rests = [
        # Darjeeling (6)
        R(d,"Kunga Restaurant","Tibetan, Chinese",350,4.5,27.0412,88.2678),
        R(d,"Keventers","Continental, Cafe",400,4.4,27.0405,88.2682),
        R(d,"Sonam's Kitchen","Nepali, Tibetan",250,4.3,27.0395,88.2672),
        R(d,"Gatty's Cafe","Italian, Continental",500,4.6,27.0418,88.2685),
        R(d,"Boney's Snack Bar","Indian, Fast Food",200,4.2,27.0408,88.2675),
        R(d,"Penang Restaurant","Chinese, Thai",350,4.1,27.0402,88.2670),
        # Sikkim (5)
        R(s,"The Coffee Shop MG Marg","Cafe, Continental",400,4.3,27.3318,88.6142),
        R(s,"Taste of Tibet","Tibetan, Sikkimese",300,4.5,27.3316,88.6135),
        R(s,"Roll House Gangtok","Street Food, Indian",150,4.2,27.3312,88.6140),
        R(s,"Dragon Wok","Chinese, Pan Asian",450,4.3,27.3308,88.6138),
        R(s,"Baker's Cafe","Cafe, Bakery, Continental",350,4.4,27.3320,88.6145),
        # Kalimpong (3)
        R(k,"Gompu's Bar & Restaurant","Indian, Chinese, Tibetan",350,4.3,27.0655,88.4695),
        R(k,"King Thai","Thai, Chinese",450,4.1,27.0660,88.4700),
        R(k,"Lee's Kitchen","Chinese, Tibetan",280,4.2,27.0645,88.4685),
        # Dooars (2)
        R(dr,"Murti River Dhaba","Bengali, North Indian",200,4.0,26.8910,88.7610),
        R(dr,"Gorumara Forest Kitchen","Bengali, Tribal",250,4.1,26.7130,88.8030),
        # North Bengal (2)
        R(n,"Lava View Restaurant","Bengali, Nepali",250,4.1,27.0865,88.6625),
        R(n,"Rishop Kitchen","Nepali, Home Style",200,4.3,27.0715,88.6715),
        # Siliguri (3)
        R(si,"City Hut Dhaba","North Indian, Bengali",300,4.2,26.7160,88.4200),
        R(si,"Khana Khazana","North Indian, Mughlai",400,4.3,26.7140,88.4180),
        R(si,"Cafe de Monk","Cafe, Continental",350,4.1,26.7170,88.4190),
        # Pelling (2)
        R(pl,"Melting Point Pelling","Tibetan, Indian, Continental",350,4.2,27.3008,88.2368),
        R(pl,"Lotus Bakery & Cafe","Cafe, Bakery",250,4.3,27.3000,88.2375),
        # Samsing (1)
        R(sm,"Samsing Tea Stall","Bengali, Snacks",100,4.0,26.9505,88.7205),
    ]

    for r in rests:
        db.add(r)
    db.flush()

    # ╔═══════════════════════════════════════════════════════════╗
    # ║  TRAVEL COSTS (from Kolkata) — 22 options                ║
    # ╚═══════════════════════════════════════════════════════════╝

    costs = [
        # Kolkata → Darjeeling
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Darjeeling",mode="train",cost_inr=650,duration_hours=10,frequency="2x daily (NJP)"),
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Darjeeling",mode="flight",cost_inr=4500,duration_hours=1.5,frequency="Daily (Bagdogra)"),
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Darjeeling",mode="bus",cost_inr=800,duration_hours=14,frequency="Daily overnight"),
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Darjeeling",mode="shared_cab",cost_inr=1200,duration_hours=12,frequency="On demand"),
        # Kolkata → Sikkim
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Sikkim",mode="train",cost_inr=700,duration_hours=12,frequency="Daily (NJP + cab)"),
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Sikkim",mode="flight",cost_inr=5000,duration_hours=2,frequency="Daily (Bagdogra + cab)"),
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Sikkim",mode="bus",cost_inr=900,duration_hours=16,frequency="Daily"),
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Sikkim",mode="shared_cab",cost_inr=1500,duration_hours=14,frequency="On demand"),
        # Kolkata → Kalimpong
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Kalimpong",mode="train",cost_inr=600,duration_hours=11,frequency="Daily (NJP + cab)"),
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Kalimpong",mode="flight",cost_inr=4500,duration_hours=2,frequency="Daily (Bagdogra + cab)"),
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Kalimpong",mode="shared_cab",cost_inr=1100,duration_hours=12,frequency="On demand"),
        # Kolkata → Dooars
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Dooars",mode="train",cost_inr=500,duration_hours=8,frequency="2x daily"),
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Dooars",mode="bus",cost_inr=600,duration_hours=10,frequency="Daily"),
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Dooars",mode="shared_cab",cost_inr=1000,duration_hours=9,frequency="On demand"),
        # Kolkata → North Bengal
        TravelCost(id=_uid(),from_region="Kolkata",to_region="North Bengal",mode="train",cost_inr=550,duration_hours=9,frequency="Daily (NJP + local)"),
        TravelCost(id=_uid(),from_region="Kolkata",to_region="North Bengal",mode="shared_cab",cost_inr=1300,duration_hours=11,frequency="On demand"),
        # Kolkata → Siliguri
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Siliguri",mode="train",cost_inr=450,duration_hours=8,frequency="3x daily"),
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Siliguri",mode="flight",cost_inr=3500,duration_hours=1.5,frequency="Daily (Bagdogra)"),
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Siliguri",mode="bus",cost_inr=550,duration_hours=10,frequency="Multiple daily"),
        # Kolkata → Pelling
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Pelling",mode="train",cost_inr=750,duration_hours=14,frequency="Daily (NJP + cab)"),
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Pelling",mode="flight",cost_inr=5500,duration_hours=3,frequency="Daily (Bagdogra + cab)"),
        TravelCost(id=_uid(),from_region="Kolkata",to_region="Pelling",mode="shared_cab",cost_inr=1800,duration_hours=15,frequency="On demand"),
    ]

    for t in costs:
        db.add(t)

    db.commit()
    db.close()

    # Print summary
    total_places = len(all_places)
    total_hotels = len(hotels)
    total_restaurants = len(rests)
    total_transport = len(costs)

    print(f"✅ Database seeded successfully!")
    print(f"   Regions:     9")
    print(f"   Places:      {total_places}")
    print(f"     Darjeeling:  {len(darj_places)}")
    print(f"     Sikkim:      {len(sikk_places)}")
    print(f"     Kalimpong:   {len(kali_places)}")
    print(f"     Dooars:      {len(door_places)}")
    print(f"     North Bengal:{len(nbgl_places)}")
    print(f"     Siliguri:    {len(sili_places)}")
    print(f"     Samsing:     {len(sams_places)}")
    print(f"     Hidden Gems: {len(hidg_places)}")
    print(f"     Pelling:     {len(pell_places)}")
    print(f"   Hotels:      {total_hotels}")
    print(f"   Restaurants:  {total_restaurants}")
    print(f"   Transport:   {total_transport}")
