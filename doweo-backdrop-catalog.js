/* DoWeo curated backdrop library. Stable Unsplash image IDs, not random photo URLs.
 * Used by both the shared tracker backdrop selector and local tracker banner picker.
 * Photo assets stay at Unsplash; do not copy third-party images into this repository.
 */
(function () {
  "use strict";
  function photo(id,label,group,photoId,fallback,side) {
    function layer(width,quality) {
      return 'linear-gradient(180deg,rgba(10,27,46,.08),rgba(10,27,46,.56)),url("https://images.unsplash.com/photo-' +
        photoId + '?auto=format&fit=crop&w=' + width + '&q=' + quality + '"),linear-gradient(135deg,' + fallback + ')';
    }
    return { id:id,label:label,group:group,side:side,css:layer(1600,78),preview:layer(440,64),
      kind:"photo",provider:"Unsplash" };
  }
  function artwork(id,label,group,css,side) {
    return { id:id,label:label,group:group,side:side,css:css,preview:css,kind:"design" };
  }
  var catalog = Object.create(null);
  var photos = [["tropicalEscape","Tropical Escape","nature","1507525428034-b723cf961d3e","#0b6d8e,#08354e",[92,183,203]],["alpineLakeScenic","Alpine Lake","nature","1470770841072-f978cf4d019e","#28637b,#132f4a",[100,165,184]],["midnightOcean","Midnight Ocean","nature","1518837695005-2083093ee35b","#0b456f,#071c3a",[76,126,174]],["forestCanopy","Forest Canopy","nature","1441974231531-c6227db76b6e","#1f6359,#0b2936",[92,162,142]],["snowyPeaks","Snowy Peaks","nature","1464822759023-fed622ff2c3b","#6387a1,#102d46",[143,177,195]],["desertDunesScenic","Desert Dunes","nature","1509316785289-025f5b846b35","#b7956b,#5a4055",[195,163,132]],["auroraBorealis","Northern Lights","nature","1531366936337-7c912a4589a7","#1c807e,#101b4c",[97,171,169]],["cottonCandySky","Cotton Candy Sky","nature","1500530855697-b586d89ba3ee","#b48dbe,#46679b",[184,156,195]],["morningMist","Morning Mist","nature","1448375240586-882707db888b","#4b8a8f,#193b4e",[138,182,181]],["nycSkyline","NYC Skyline","cities","1486406146926-c627a92ad1ab","#29506b,#11253c",[119,153,181]],["parisSunset","Paris Sunset","cities","1502602898657-3e91760cbb34","#a87e85,#263b60",[180,149,162]],["tokyoNights","Tokyo Nights","cities","1519501025264-65ba15a82390","#535291,#091e3b",[137,122,189]],["amalfiCoast","Amalfi Coast","cities","1533105079780-92b9be482077","#227a91,#e8b18c",[110,166,190]],["londonLights","London Lights","cities","1513635269975-59663e0ac1ad","#344d7a,#142c50",[110,144,178]],["greekIslands","Greek Islands","cities","1678266561093-324802646fb2","#4993b2,#eef1ef",[146,197,207]],["dolphinBlue","Dolphin Blue","animals","1607153333879-c174d265f1d2","#0c7297,#092d4c",[103,181,206]],["seaTurtleReef","Sea Turtle Reef","animals","1709483095301-2d1f3e95b1d4","#19849c,#0b4058",[105,184,191]],["koiGarden","Koi Garden","animals","1677125055030-0c4c9f310338","#274a57,#c86d55",[138,153,151]],["jellyfishGlow","Jellyfish Glow","animals","1641796457805-4716a3c4dd33","#183e91,#9a69ad",[129,134,197]],["whaleHorizon","Whale Horizon","animals","1568430328012-21ed450453ea","#1c628a,#0c3149",[101,159,187]],["seaOtterCoast","Sea Otter Coast","animals","1698435354379-b10bcc803369","#2b6b77,#152f46",[127,171,177]],["arcticFox","Arctic Fox","animals","1577703451648-77e854069658","#9baec0,#4a647b",[179,197,212]],["polarBearIce","Polar Bear Ice","animals","1614720216135-c83575f58165","#bdced6,#3b7991",[175,200,209]],["penguinColony","Penguin Colony","animals","1603548746365-0c7a1583d826","#89a6b6,#133a52",[147,179,192]],["snowLeopard","Snow Leopard","animals","1689847190291-f8e0823f13ab","#858b95,#2c4057",[157,162,167]],["redPandaForest","Red Panda Forest","animals","1714067557102-1ae9d7d9d8a4","#4f7f51,#974c38",[134,167,131]],["deerMeadow","Deer Meadow","animals","1484406566174-9da000fda645","#638066,#283d44",[133,162,128]],["wolfMoon","Wolf Moon","animals","1691433790054-5b3821080f4f","#728399,#1a2d4a",[134,148,166]],["owlDusk","Owl Dusk","animals","1662432182357-a9aac9d116ff","#6f7b84,#202d43",[144,152,160]],["foxHollow","Fox Hollow","animals","1562961799-8e7ea406c781","#a85d39,#283c39",[181,143,115]],["lionGold","Lion Gold","animals","1546182990-dffeafbe841d","#b28b4f,#5a4333",[190,162,113]],["elephantTrail","Elephant Trail","animals","1698765165984-5be7d1886aa1","#77766c,#3a4545",[158,162,151]],["zebraHorizon","Zebra Horizon","animals","1667550507974-cc647990b75a","#9d985f,#565346",[169,164,139]],["giraffeSunset","Giraffe Sunset","animals","1535338454770-8be927b5a00b","#ae724c,#5d4655",[192,148,121]],["cheetahMotion","Cheetah Motion","animals","1759329234776-39f0f1d2d3ec","#a9996c,#4b543e",[181,174,134]],["butterflyGarden","Butterfly Garden","animals","1601328304599-c03d52d1cb3f","#9b87ac,#4d8569",[164,171,166]],["bunnyField","Bunny Field","animals","1719865968519-21c68aff9de0","#8b9e7e,#3d6255",[153,175,151]],["duckPond","Duck Pond","animals","1555852091-8a1ac8bcb3d8","#49808a,#254f64",[120,169,176]],["puppySky","Puppy Sky","animals","1552053831-71594a27632d","#779cb4,#314759",[146,178,198]],["kittenWindow","Kitten Window","animals","1514888286974-6c03e2ca1dba","#8395a5,#5c6d7e",[157,170,180]],["mantaRay","Manta Ray","animals","1532007356923-2f7d881227c2","#2757a3,#142c61",[95,143,184]],["tropicalReefFish","Tropical Reef Fish","animals","1546026423-cc4642628d2b","#268c96,#155770",[119,188,193]],["oceanSeal","Ocean Seal","animals","1727448667091-9a05507d2f68","#427589,#23415d",[139,166,183]],["seaLionCoast","Sea Lion Coast","animals","1623773287951-5d011114862b","#28859c,#25475b",[114,173,184]],["reefOctopus","Reef Octopus","animals","1544551763-46a013bb70d5","#14566a,#784e56",[128,160,162]]];
  var designs = [["oceanGradient","Ocean Gradient","gradients","radial-gradient(circle at 80% 12%,#60F1AD88,transparent 43%),linear-gradient(125deg,#071b37 10%,#12859b 70%,#102B40)",[108,191,186]],["lavenderDream","Lavender Dream","gradients","radial-gradient(circle at 22% 75%,#fec8e4aa,transparent 44%),radial-gradient(circle at 80% 20%,#adc7ff99,transparent 45%),linear-gradient(120deg,#58559c,#ba85ce)",[181,162,210]],["midnightNavy","Midnight Navy","gradients","radial-gradient(ellipse at 72% 12%,#355E72,transparent 53%),linear-gradient(135deg,#07101f,#0A1B2E 65%,#173750)",[91,122,149]],["liquidWaves","Liquid Waves","gradients","radial-gradient(ellipse at 80% 10%,#71f1d5aa,transparent 40%),repeating-radial-gradient(ellipse at 12% 130%,#0d496a 0 17px,#216d87 28px,#0a2945 47px,#0e5a74 67px)",[102,176,192]],["mintFrost","Mint Frost","gradients","radial-gradient(ellipse at 8% 90%,#b3fce0,transparent 62%),linear-gradient(125deg,#0e5161,#7edbbf 58%,#e3fff4)",[168,224,211]],["auroraGradient","Aurora Gradient","gradients","radial-gradient(ellipse at 30% 12%,#69e8d1bb,transparent 43%),radial-gradient(ellipse at 82% 75%,#a389edaa,transparent 48%),linear-gradient(125deg,#122647,#2d507f,#120c37)",[154,161,210]],["navyMarble","Navy Marble","textures","repeating-linear-gradient(124deg,transparent 0 20px,#bed7e717 21px 22px,transparent 23px 82px),radial-gradient(ellipse at 70% 45%,#294f72,#071a33 70%)",[121,148,169]],["poolReflections","Pool Reflections","textures","repeating-radial-gradient(ellipse at 30% 45%,#bcfbec44 0 5px,transparent 6px 39px),radial-gradient(circle at 67% 17%,#86ffef77,transparent 45%),linear-gradient(130deg,#0c728c,#1dabc2,#075472)",[110,188,202]],["starfield","Starfield","textures","radial-gradient(1px 1px at 10% 20%,white 99%,transparent),radial-gradient(1px 1px at 33% 66%,white 99%,transparent),radial-gradient(2px 2px at 69% 30%,#b7d8f6 99%,transparent),radial-gradient(1px 1px at 84% 77%,white 99%,transparent),radial-gradient(1px 1px at 49% 14%,white 99%,transparent),linear-gradient(145deg,#02091d,#10284c)",[90,114,143]],["frostedGlass","Frosted Glass","textures","radial-gradient(ellipse at 13% 33%,#d4edf555,transparent 47%),radial-gradient(ellipse at 91% 68%,#bbdfef33,transparent 46%),linear-gradient(145deg,#183c57,#7698a8 55%,#12364d)",[150,181,197]],["seaFoam","Sea Foam","textures","repeating-radial-gradient(ellipse at 76% 105%,#cdfdf388 0 2px,transparent 4px 34px),radial-gradient(ellipse at 5% 5%,#b3e7ef66,transparent 40%),linear-gradient(125deg,#04677d,#2dabb6 53%,#04415b)",[120,191,195]],["topographicLines","Topographic Lines","textures","repeating-radial-gradient(ellipse at 27% 64%,transparent 0 11px,#abc6d744 12px 13px,transparent 14px 27px),linear-gradient(115deg,#071b2e,#173750)",[112,147,166]],["brushedMetal","Brushed Metal","textures","repeating-linear-gradient(178deg,#a1b7ce11 0 1px,transparent 1px 4px),linear-gradient(120deg,#0b1c2f,#36546e 52%,#10263b)",[117,143,166]],["geometricArcs","Geometric Arcs","textures","repeating-radial-gradient(circle at 0% 100%,transparent 0 22px,#74b7cc33 24px 25px,transparent 26px 54px),linear-gradient(120deg,#0b2b42,#1d5262)",[102,157,178]],["softBokeh","Soft Bokeh","textures","radial-gradient(circle at 12% 28%,#9defd955 0 5%,transparent 12%),radial-gradient(circle at 70% 19%,#b9d9ff66 0 5%,transparent 15%),radial-gradient(circle at 83% 76%,#4eaeca88 0 6%,transparent 17%),radial-gradient(circle at 41% 72%,#6feac877 0 5%,transparent 15%),linear-gradient(130deg,#061b32,#12657a)",[113,178,188]]];
  photos.forEach(function (item) { catalog[item[0]]=photo.apply(null,item); });
  designs.forEach(function (item) { catalog[item[0]]=artwork.apply(null,item); });
  // Workspace-specific animal photos: each source page explicitly grants the standard Unsplash License.
  var licensedAnimals = [
  [
    "animalSeaTurtle",
    "Ocean Turtle",
    "1526999310321-28993e081678",
    "https://unsplash.com/photos/underwater-photography-of-turtle-yXFEA1LzOyg",
    "Anna Wangler",
    "#0b4058,#19849c",
    [
      105,
      184,
      191
    ]
  ],
  [
    "animalWinterFox",
    "Winter Fox",
    "1753638182474-37a3af427e58",
    "https://unsplash.com/photos/a-red-fox-is-sitting-elegantly-in-the-snow-i3ZG5daXmBQ",
    "Cody Boileau",
    "#9baec0,#4a647b",
    [
      179,
      197,
      212
    ]
  ],
  [
    "animalHighlands",
    "Scottish Highlands",
    "1789952070881-91c4bce12de3",
    "https://unsplash.com/photos/highland-cattle-in-green-field-k-f9vvAIXnk",
    "Patrick Hendry",
    "#638066,#283d44",
    [
      133,
      162,
      128
    ]
  ],
  [
    "animalWoodlandDeer",
    "Woodland Deer",
    "1790565814590-0ce3fa5cf33d",
    "https://unsplash.com/photos/deer-in-misty-evergreen-meadow-iFWGdUOAHIA",
    "Emma Swoboda",
    "#638066,#283d44",
    [
      133,
      162,
      128
    ]
  ],
  [
    "animalSafariSunset",
    "Safari Sunset",
    "1597419957697-30385606b5b4",
    "https://unsplash.com/photos/silhouette-of-giraffe-during-sunset-Y8cr-R_i1vg",
    "Sean Robertson",
    "#ae724c,#5d4655",
    [
      192,
      148,
      121
    ]
  ],
  [
    "animalAntarctica",
    "Antarctica",
    "1550757749-1a5d7b7b98a4",
    "https://unsplash.com/photos/group-of-penguins-near-mountain-covered-with-snow-3eFEYj1wAhY",
    "James Eades",
    "#89a6b6,#133a52",
    [
      147,
      179,
      192
    ]
  ],
  [
    "animalGoldenLion",
    "Golden Lion",
    "1712609114105-9eed205ec6f2",
    "https://unsplash.com/photos/a-lion-laying-in-a-field-of-tall-grass-dlDrVouG4jY",
    "Hendrik Prinsloo",
    "#b28b4f,#5a4333",
    [
      190,
      162,
      113
    ]
  ],
  [
    "animalBambooPanda",
    "Bamboo Panda",
    "1527118732049-c88155f2107c",
    "https://unsplash.com/photos/panda-eating-bamboo-s-fD5Tpew2k",
    "Jay Wennington",
    "#4f7f51,#283d44",
    [
      134,
      167,
      131
    ]
  ],
  [
    "animalMountainHorses",
    "Mountain Horses",
    "1754922880146-825201b0fcd8",
    "https://unsplash.com/photos/horses-grazing-in-a-lush-green-mountain-meadow-rBxcCPmHJYk",
    "Alexandro Pasqualicchio",
    "#638066,#283d44",
    [
      133,
      162,
      128
    ]
  ]
];
  window.DoWeoAnimalWallpapers = Object.freeze(licensedAnimals.map(function(row){
    return Object.freeze(Object.assign(photo(row[0],row[1],"animals",row[2],row[5],row[6]),{
      photoId:row[2],photoPage:row[3],photographer:row[4],license:"Unsplash License",licenseUrl:"https://unsplash.com/license"
    }));
  }));
  window.DoWeoBackdropCatalog = Object.freeze(catalog);
  window.DoWeoBackdropCategories = Object.freeze([
    {id:"all",label:"All"},
    {id:"nature",label:"Nature & Landscapes"},
    {id:"cities",label:"Cities & Travel"},
    {id:"gradients",label:"Gradients & Abstract"},
    {id:"textures",label:"Textures & Designs"},
    {id:"animals",label:"Animals"}
  ]);
}());
