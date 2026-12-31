"use strict";

const drawDish = (() => {
  const ink = "#371e19", milk = "#fff9df", butter = "#ffcf43", herb = "#78ad38";
  const tomato = "#f75532", mint = "#6fd0ac", toast = "#e69a43";
  const path = (d, color, w = 3.5) =>
    `<path fill="${color}" d="${d}" stroke-width="${w}"/>`;
  const line = (d, color = ink, w = 3) =>
    `<path d="${d}" stroke="${color}" stroke-width="${w}"/>`;
  const oval = (x, y, rx, ry, color, w = 0) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" stroke-width="${w}"/>`;
  const at = (shape, x, y, angle = 0, size = 1) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">${shape}</g>`;
  const scatter = (shape, places) => places.map(place => at(shape, ...place)).join("");
  const shadow = oval(80, 134, 47, 8, "#ebc699");
  const steam = '<g class="steam">' + line("M56 36c-10-12 7-13-1-24M80 34c13-15-10-15 1-29M103 37c-7-10 10-14 2-22", "#b86642", 4.5) + "</g>";
  const sprig = path("M0 2Q-19 6-20-9Q-5-14 0-1Q2-19 19-14Q18 2 0 2Z", herb, 2.5)
    + line("M-12-5 0 2 11-9", "#386833", 2);
  const cube = path("M-10-5 0-11 11-7 10 5 0 10-10 6Z", milk, 2.5)
    + path("M-10-5 0 0 11-7 10 5 0 10-10 6Z", "#ffcc7c", 1.8) + line("M0 0V9", ink, 1.7);
  const onion = oval(0, 0, 6, 4, "#cce473", 2) + oval(0, 0, 3, 1.6, "#468334");
  const scallions = scatter(onion, [[40,73,28],[69,84,-12],[116,64,6],[94,80,24,.8]]);
  const swirl = line("M37 71c5-15 80-17 85-3 5 15-54 21-63 9-9-10 40-15 38-5q-2 5-18 4", "#ffebae", 4.7);
  const cucumber = oval(0,0,16,12,"#5caf54",2.8) + oval(0,0,12,8,"#d8f192")
    + line("M-7-1l3 1m3-4 1 2m4 2 4-1M0 3l-2 2","#699538",2.3);
  const corn = path("M-6-4Q-2-8 6-5L5 4Q0 7-5 4Z", butter, 1.8) + line("M-3-3h4",milk,1.6);
  const kernels = scatter(corn,[[40,71,16],[58,61,-12],[70,79,12],[93,70,-15],[114,76,22],[84,57,12],[54,80,-9]]);
  const dumpling = path("M-25 11Q-24-7-7-14Q9-23 22 3Q34 17-5 16Q-23 17-25 11Z",milk,3)
    + path("M-22 7q14 8 44-4Q30 16-7 14q-12 0-15-7Z","#e6ae68",0)
    + line("M-19 7Q-9-7 4-14M-10-6q7-1 11 4M-5-10q9 1 12 5M2-14q7 1 11 6",ink,2.3);
  const pair = scatter(dumpling,[[58,65,-14,.94],[100,67,18,.97]]);
  const mushroom = path("M-5-2-8 12Q0 16 7 12L4-4Z",milk,2.5)
    + path("M-17 0C-20-24 19-23 17 0Q15 8-17 0Z","#c47946",2.8)
    + line("M-11-6q2-5 9-5","#ffe2a1",3);
  const mushrooms = scatter(mushroom, [[63,67,-20],[99,64,17,.88]]);
  const chicken = path("M6 4 28-13Q25-23 32-24Q39-26 39-19Q51-19 48-11Q46-6 35-7L15 14Z",milk,3)
    + path("M-31 9Q-29-9-10-11Q3-12 12-18Q19-19 22-12L28-3Q30 4 20 8Q16 9 6 20C-10 35-34 27-31 9Z","#de7335",3.5)
    + line("M-22 5Q-19-3-9-3L1-4","#ffce7a",4.5) + line("M-13 18Q4 17 12 4","#a24024",4);
  const noodles = path("M29 74Q37 58 51 58Q63 43 80 54Q107 41 121 70Q117 85 86 85Q48 88 29 74Z","#f4ae32",2.7)
    + line("M36 72Q56 51 81 76t31-12M43 76Q52 61 70 75T105 81M54 57q9-6 26 9t22-5M73 56q6 0 14 7t9-8","#9d5026",3.4)
    + line("M35 70Q56 49 81 74t31-12M43 74Q52 59 70 73T105 79M54 55q9-6 26 9t22-5M73 54q6 0 14 7t9-8","#ffe791",3);
  const rice = path("M33 75Q30 63 43 63Q40 52 57 52Q64 42 75 47Q86 37 94 49Q108 43 111 55Q124 53 123 68Q131 77 119 80Q75 91 33 75Z",milk,2.8)
    + line("M43 72l4-4m10-7 5 3m10-10 4 4m-8 16 5-3m16-15 4-1m-1 16-3 4m17-13 5 4m0 9 4-3m-61 4 5 2","#d69954",3.5);
  const gravy = path("M45 61Q58 48 68 54Q78 44 91 53Q111 50 117 61Q117 69 98 65C97 83 84 81 83 67Q68 61 59 68Q41 74 45 61Z","#99502a",2.4)
    + line("M58 59l8-1m17-2 10 2","#ffb464",3);

  function bowl(liquid, topping, stripe = tomato, hot = false) {
    return shadow + (hot ? steam : "")
      + path("M48 117H112L109 134Q80 146 51 134Z",stripe)
      + path("M13 71Q18 129 80 131Q142 129 147 71Z",milk,4)
      + path("M20 84Q31 128 89 128Q58 124 48 94Z","#efc689",0)
      + path("M17 85C39 106 121 106 143 85L139 97C113 118 47 118 21 97Z",stripe,2.5)
      + line("M109 116q12-4 17-10","#d39b56",3)
      + oval(80,69,68,26,milk,4) + oval(80,70,59,19,liquid,2.6)
      + line("M28 69Q36 59 59 57M111 59l8 2",milk,3.6)
      + topping;
  }

  function sandwich(filling, bread, crust) {
    const slice = path("M19 77L63 30Q67 25 76 29L139 70Q148 77 137 87L25 95Q12 95 19 77Z",crust,3.8)
      + path("M18 77L64 28Q68 25 76 29L139 70Q146 77 134 78L27 86Q13 86 18 77Z",bread,3.5);
    return shadow + at(slice,0,33) + filling + slice
      + line("M45 70l25-27M68 67l17-19M89 65l11-10",crust,5.2)
      + line("M30 75l8-8M106 68h8","#fff3bd",3);
  }
  const layers = path("M25 97Q34 87 64 91L135 84Q148 96 131 104L37 113Q14 114 25 97Z",tomato)
    + path("M21 85L127 76L135 91L94 111L75 97L37 106Z",butter)
    + path("M22 80 137 72Q147 83 135 87Q138 99 119 94Q107 85 99 95T74 94Q64 91 53 99Q46 105 35 100Q14 104 22 80Z",herb,3);
  const cherry = oval(0,0,13,12,tomato,2.8) + line("M-7-3l4-4",milk,3.2);
  const salad = scatter(path("M-15 14Q-28 9-22-2Q-24-14-10-14Q-4-26 8-17Q25-20 22-4Q30 11 12 15Z","#86c24b",2.7)
    + line("M0 14 0-10M0 7l-11-8M0 0l10-7","#42823e",3),[[46,57,-42],[111,52,35],[78,44,7],[66,63,-20,.9]])
    + at(cucumber,95,66,23) + at(cherry,51,66) + at(cherry,107,43,0,.8);
  const scoop = path("M-30 7C-35-32 26-37 30 4Q39 19 22 17Q14 26 2 18Q-9 27-19 18Q-38 20-30 7Z","#ff9d91")
    + line("M-19-5q3-7 12-8","#ffe2ae",4);
  const cone = path("M40 63H120L86 143Q80 151 75 143Z","#eea54a",4)
    + line("M50 81 96 111M65 74l39 24M64 115l49-32M56 98l32-24M74 130l16-13","#ab5c28",2.6)
    + at(scoop,80,55,0,1.35) + at(cherry,86,23)
    + line("M87 19Q89 10 100 8") + at(sprig,92,15,18,.55)
    + line("M63 54l3-4m13 10 4 3m15-18 6 1","#b74332",3);
  const pizza = path("M23 43Q75-2 141 39L84 138Q79 146 72 139Z","#d68232",4)
    + path("M27 47Q73 13 135 42L112 83Q113 103 103 96L82 131Q77 140 71 130L52 93Q41 94 44 80Z",butter)
    + path("M18 41Q77-6 143 36Q149 49 134 54Q80 17 30 58Q12 58 18 41Z",toast,4)
    + line("M32 42Q62 20 99 29","#ffdc80",5)
    + scatter(cherry,[[57,63,0,.9],[101,63],[78,99,0,.84]]) + at(sprig,81,75,-18,.67);
  const pancake = path("M26 79Q80 62 134 79V90Q80 121 26 90Z","#d7802e")
    + oval(80,79,54,18,"#ffd271",3.3);
  const stack = shadow + at(pancake,0,24) + at(pancake,-4,8) + at(pancake,1,-8) + at(pancake,-1,-24)
    + path("M42 52Q53 41 84 45Q110 43 119 54Q132 64 114 68L113 89Q109 98 103 88L100 71Q82 64 78 72Q77 86 68 84Q60 83 62 68Q34 64 42 52Z","#ac4522",2.7)
    + at(cube,81,49,0,1.45);
  const biscuit = path("M-31-26Q-31-35-24-35H25Q32-35 32-27V27Q32 35 25 35H-24Q-31 35-31 27Z","#f8b646")
    + path("M-31-28Q-31-35-24-35H24Q28-35 28-27V22Q28 30 22 30H-24Q-31 30-31 24Z","#ffdd80",2)
    + scatter(oval(0,0,2.9,3.3,"#bd6730"),[[-17,-19],[0,-19],[16,-19],[-17,-2],[0,-2],[16,-2],[-17,15],[0,15],[16,15]]);
  const bread = shadow + path("M34 121C19 117 27 90 19 74Q8 46 53 35Q112 14 136 53Q144 74 130 82V115Q128 129 108 129H55Z","#cd7128",4)
    + path("M32 112 28 75Q8 56 38 40Q90 17 110 55Q117 71 102 80L105 115Q105 121 92 121H41Q32 121 32 112Z","#ffcb68")
    + path("M40 109L37 73Q22 60 45 48Q78 33 97 57Q108 68 93 74L95 110Z","#fff0b1",2.7)
    + line("M50 64l2-2m14 22 2-4m11-23 3 2m-4 40h3m-27-4h1","#e4a25b",4);
  function glass(color, garnish) {
    return shadow + line("M98 56l10-38 21-5",ink,10) + line("M98 56l10-38 21-5",tomato,5)
      + path("M38 39H122L110 129Q80 148 50 129Z","#cbf4f3",4)
      + path("M44 57H116L106 124Q80 136 54 124Z",color,2.5)
      + oval(80,40,42,10,"#eafffa",3.5) + oval(80,56,36,8,color,2.5)
      + garnish + line("M52 51l4 30m1 9 1 6M64 121l10 2","#fff9df",4);
  }
  const pudding = shadow + oval(80,115,64,20,milk,3.4)
    + path("M33 109 46 49H114L127 109Q83 138 33 109Z","#ffdb58",4)
    + line("M43 108l11-50m61 48-9-45","#f7a32e",7)
    + oval(80,49,34,13,"#ee872d",3.8) + at(kernels,20,-4,0,.75);
  function cereal(color, center) {
    const ring = oval(0,0,8.4,7,color,2.4) + oval(0,0,3,2,milk,1.7);
    return bowl(milk,scatter(ring,[[41,71,15],[56,61,-20],[64,77],[88,80,9],[97,62,-20],[116,71],[78,58]])+center,mint);
  }
  const basil = at(sprig,79,69,-10,.94);
  const tofu = scatter(cube, [[58,70,11],[78,59,-13],[101,70,5]]);
  const crumbs = scatter(cube, [[44,70,9,.7],[95,63,-15,.77],[88,78,15,.65]]);
  const sauce = line("M40 65Q55 54 74 64T116 62M56 76Q67 70 81 75T103 73","#ce4125",5);
  const berry = path("M-12-5Q-13-16 0-12Q17-16 12-1Q9 8 1 12Q-10 8-12-5Z",tomato,2.7)
    + at(sprig,0,-10,0,.57) + line("M-5-3l1 1m8-2v1M1 4h1",milk,2.2);

  const art = new Map(Object.entries({
    "Tomato soup": bowl("#ef4927",swirl+basil,tomato,true),
    "Club sandwich": sandwich(layers,"#ffe8ac",toast),
    "Noodle soup": bowl("#ee8e2a",noodles+scallions,mint,true),
    "Garden salad": bowl("#399c54",salad,herb),
    "Pumpkin soup": bowl("#ff9924",swirl+scallions,herb,true),
    "Cheese pizza": shadow + pizza,
    "Vegetable soup": bowl("#fba836",crumbs+scallions+at(cherry,66,64,0,.7),mint,true),
    "Pancakes": stack,
    "Miso soup": bowl("#bc632c",tofu+scallions,tomato,true),
    "Ice cream": cone,
    "Dumplings in broth": bowl("#eca23c",pair+scallions,tomato,true),
    "Steamed dumplings": shadow+steam+at(dumpling,78,61,4,1.5)+at(dumpling,50,95,-25,1.3)+at(dumpling,110,95,13,1.25),
    "Noodles in broth": bowl("#f1a63b",noodles+basil,tomato,true),
    "Noodles in sauce": bowl("#ce4125",noodles+sauce+basil,mint,true),
    "Rice in broth": bowl("#e89623",rice+scallions,mint,true),
    "Fried rice": bowl("#e78c21",rice+kernels+scallions,tomato,true),
    "Chicken broth": bowl("#ffb735",at(chicken,82,57,0,.9)+scallions,mint,true),
    "Chicken in gravy": bowl("#965628",at(chicken,72,58,0,1.15)+gravy,butter,true),
    "Mushroom broth": bowl("#e69d37",mushrooms+scallions,butter,true),
    "Mushroom sauce": bowl("#99532e",swirl+mushrooms,mint),
    "Gazpacho": bowl("#e6422c",crumbs+scallions,mint),
    "Tomato juice": glass("#ed4b32",at(cherry,84,89,0,1.38)+at(sprig,84,77,8,.82)),
    "Cold borscht": bowl("#b02058",swirl+scallions,butter),
    "Cereal in milk": cereal("#eca64b",at(corn,81,70,5)),
    "Cucumber soup": bowl("#a9cc55",swirl+at(cucumber,78,65,-20),mint),
    "Cucumber water": glass("#b4efda",at(cucumber,85,81,23)+at(cucumber,80,106,-14,.94)),
    "Chilled melon soup": bowl("#ffb954",swirl+at(sprig,103,63),mint),
    "Melon smoothie": glass("#ffbf60",at(sprig,49,44,5,1.3)+line("M70 77l4 3m14 22 5-3m3-23 2-3",milk,4)),
    "Cold corn soup": bowl("#ffdd79",kernels+at(sprig,92,73,10,.76),tomato),
    "Corn pudding": pudding,
    "Soup dumplings": bowl("#ffcb66",at(dumpling,80,48,0,1.37)+pair,mint,true),
    "Soup crackers": shadow+at(biscuit,58,74,-19,1.28)+at(biscuit,100,88,19,1.22),
    "Soup bread": bread,
    "Toasted sandwich": sandwich(layers,"#f7bc62","#b75924"),
    "Ice cream sandwich": sandwich(path("M22 84L137 73V99Q130 107 118 104Q113 122 103 106L25 114Z","#ffd3c6"),"#9c5029","#672d1b"),
    "Beef broth": bowl("#aa4a22",swirl+scallions,tomato,true),
    "Tofu in broth": bowl("#f8af31",tofu+scallions,mint,true),
    "Rice in sauce": bowl("#ea582e",rice+sauce,mint,true),
    "Rice in gravy": bowl("#944627",rice+gravy,butter,true),
    "Hot tomato soup": bowl("#ef4927",swirl+crumbs,tomato,true),
    "Hot miso soup": bowl("#bc632c",tofu+basil,tomato,true),
    "Hot onion soup": bowl("#bd6231",crumbs+at(onion,68,68,8,2.3)+scallions,butter,true),
    "Hot corn soup": bowl("#ffde70",kernels+scallions,mint,true),
    "Cocoa cereal": cereal("#9d582e",""),
    "Fruit cereal": cereal("#ffad34",at(berry,69,64,20,.9)+at(berry,112,73,-18,.85)),
  }));

  return item => {
    const food = document.getElementById("food");
    const emoji = document.getElementById("emoji");
    const drawing = art.get(item.name);
    food.innerHTML = drawing || "";
    food.toggleAttribute("hidden", !drawing);
    emoji.hidden = !!drawing;
    emoji.textContent = drawing ? "" : item.emoji;
  };
})();
