# AENEAS 2D Battle Sprite Sheet & Arena Art — Local Path Generation Skill (`SKILL.md`)

> ใช้ไฟล์นี้สั่งงาน AI Agent / ChatGPT ที่มีสิทธิ์อ่านไฟล์ในเครื่อง โดยทุก Prompt ระบุ **Absolute Path ของภาพต้นฉบับและปลายทางที่จะเซฟไว้ครบถ้วน** ไม่ต้องอัปโหลดไฟล์เอง

---

## 0. One-Shot Batch Prompt (ก็อปวางสั่งรันทั้งหมดทีเดียว)

```text
Read /Users/unknowss/Documents/GitHub/AENEAS/SPRITE_SHEET_SKILL.md and generate all remaining 2D battle sprite sheets (11 heroes + 13 monsters) and 4 arena backdrops listed in Sections 2, 3, and 4.
For every entry:
1. Open and inspect the exact reference image at the listed path on disk.
2. Follow all Core Rules in Section 1 strictly (exact 2x2 grid, consistent likeness/armor/weapon, correct facing direction, flat uniform #00FF00 or #FF00FF chroma-key background with zero grid lines/text/shadows/glow bleed).
3. Save each raw 2x2 sprite sheet to its exact Output Path in /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/ (create the folder if needed), and each 16:9 arena backdrop to /Users/unknowss/Documents/GitHub/AENEAS/public/assets/arenas/.
4. After generating the sprite sheets, run the batch slicer command in Section 5 to slice, chroma-key, despill, and foot-align all sheets into /Users/unknowss/Documents/GitHub/AENEAS/public/assets/sprites/sheet-*.png, and register them in /Users/unknowss/Documents/GitHub/AENEAS/src/data/artAssets.ts.
```

---

## 1. Core Rules (กติกาหลักของ Sprite Sheet)

```markdown
You are a senior 2D RPG sprite artist creating 4-frame battle sprite sheets for the fantasy RPG "AENEAS".
Always read the reference card/avatar image directly from the local file path specified in each prompt, and strictly follow these rules:

1. EXACT 2x2 GRID LAYOUT (Square 1:1 image, e.g., 1024x1024):
   - Top-Left quadrant:     IDLE (ready combat stance)
   - Top-Right quadrant:    WINDUP (raising weapon / charging spell / rearing back to strike)
   - Bottom-Left quadrant:  ATTACK (full dynamic weapon swing / lunge strike / spell release)
   - Bottom-Right quadrant: HIT (recoiling backward / flinching in pain)

2. STRICT CONSISTENCY:
   - Keep the EXACT face, hair, armor, colors, proportions, and weapon from the local reference image across all 4 quadrants.
   - Full body from head to boots/feet completely inside each quadrant with generous padding around edges.
   - NO overlapping between quadrants.

3. FACING DIRECTION:
   - HEROES: All 4 poses MUST face 3/4 RIGHT.
   - MONSTERS: All 4 poses MUST face 3/4 LEFT.

4. CLEAN CHROMA-KEY BACKGROUND (CRITICAL):
   - Use ONLY the specified flat, uniform, solid background color (#00FF00 neon green OR #FF00FF bright magenta).
   - ZERO grid lines, ZERO dividers, ZERO text, ZERO labels, ZERO ground shadows, ZERO floor, ZERO outer glow bleeding into the background.

5. ART STYLE:
   - High-fantasy hand-painted 2D RPG character sprite (crisp silhouette, rich painterly shading, vibrant colors, matching the reference image).
```

---

## 2. Ready-to-Paste Prompts — ฮีโร่ที่เหลือ 11 อาชีพ (อ้างอิง Path ตรง)

### 1) `arcanist` — Frost Archmage (`green`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/avatar-arcanist.jpg and create a 2x2 grid 2D RPG character sprite sheet (4 full-body poses in 4 equal quadrants) of the Frost Archmage matching that reference. Keep exact face, silver/frost robes, and glowing crystal ice staff in all 4 poses. All 4 poses MUST face 3/4 RIGHT.
- Top-Left (IDLE): Composed mage combat stance holding the glowing frost staff.
- Top-Right (WINDUP): Raising the frost staff high overhead with both hands, gathering arcane ice energy.
- Bottom-Left (ATTACK): Thrusting the frost staff forward to the right in a dramatic spell-casting pose, robes billowing.
- Bottom-Right (HIT): Recoiling backward in pain, leaning back defensively.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure neon green (#00FF00) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-hero-arcanist.png
```

### 2) `pathfinder` — Wind Ranger (`magenta`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/avatar-pathfinder.jpg and create a 2x2 grid 2D RPG character sprite sheet (4 full-body poses in 4 equal quadrants) of the Wind Ranger matching that reference. Keep exact face, green-and-leather ranger cloak, quiver, and ornate longbow in all 4 poses. All 4 poses MUST face 3/4 RIGHT.
- Top-Left (IDLE): Agile archer combat stance holding the longbow ready.
- Top-Right (WINDUP): Drawing the bowstring all the way back with a nocked arrow aimed to the right.
- Bottom-Left (ATTACK): Dynamic firing follow-through pose leaning forward to the right just after loosing an arrow, cloak streaming back.
- Bottom-Right (HIT): Staggering backward in pain, leaning back defensively.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure bright magenta (#FF00FF) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-hero-pathfinder.png
```

### 3) `runesmith` — Forgeguard (`green`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/avatar-runesmith.jpg and create a 2x2 grid 2D RPG character sprite sheet (4 full-body poses in 4 equal quadrants) of the Forgeguard Runesmith matching that reference. Keep exact likeness, heavy bronze-and-iron runic plate armor, and giant glowing forge warhammer in all 4 poses. All 4 poses MUST face 3/4 RIGHT.
- Top-Left (IDLE): Sturdy heavy-armor combat stance gripping the forge warhammer.
- Top-Right (WINDUP): Pulling the giant runic warhammer high back over shoulder preparing a crushing blow.
- Bottom-Left (ATTACK): Massive downward-forward hammer smash to the right with full body momentum.
- Bottom-Right (HIT): Recoiling backward bracing against an impact.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure neon green (#00FF00) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-hero-runesmith.png
```

### 4) `pyromancer` — Dawn Seraph (`green`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/avatar-pyromancer.jpg and create a 2x2 grid 2D RPG character sprite sheet (4 full-body poses in 4 equal quadrants) of the Dawn Seraph Pyromancer matching that reference. Keep exact face, crimson-and-gold flame robes, and fiery phoenix staff in all 4 poses. All 4 poses MUST face 3/4 RIGHT.
- Top-Left (IDLE): Confident fire-mage combat stance holding the flame staff.
- Top-Right (WINDUP): Raising the staff skyward with arms spread, channeling fiery power.
- Bottom-Left (ATTACK): Sweeping the flame staff forward to the right unleashing fire magic, robes flaring.
- Bottom-Right (HIT): Recoiling backward flinching in pain.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure neon green (#00FF00) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-hero-pyromancer.png
```

### 5) `tidecaller` — Tide Oracle (`magenta`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/avatar-tidecaller.jpg and create a 2x2 grid 2D RPG character sprite sheet (4 full-body poses in 4 equal quadrants) of the Tide Oracle matching that reference. Keep exact face, silver braided hair, coral tiara, teal-and-gold robes, and glowing ocean water orb in all 4 poses. All 4 poses MUST face 3/4 RIGHT.
- Top-Left (IDLE): Graceful oracle stance floating slightly while cradling the glowing water orb.
- Top-Right (WINDUP): Lifting both hands and the ocean orb high overhead channeling tides.
- Bottom-Left (ATTACK): Thrusting both palms forward to the right releasing a surge of water magic, robes flowing.
- Bottom-Right (HIT): Leaning backward shielding face in pain.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure bright magenta (#FF00FF) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-hero-tidecaller.png
```

### 6) `shadowblade` — Storm Champion (`green`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/avatar-shadowblade.jpg and create a 2x2 grid 2D RPG character sprite sheet (4 full-body poses in 4 equal quadrants) of the Storm Champion Shadowblade matching that reference. Keep exact face, dark violet/storm assassin armor, scarf/cloak, and twin glowing blades in all 4 poses. All 4 poses MUST face 3/4 RIGHT.
- Top-Left (IDLE): Low crouched dual-dagger assassin ready stance.
- Top-Right (WINDUP): Coiled low twisting torso back with twin blades crossed ready to dash-slash.
- Bottom-Left (ATTACK): Explosive lunging cross-slash forward to the right with both blades extended.
- Bottom-Right (HIT): Knocked back mid-stagger guarding with crossed blades.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure neon green (#00FF00) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-hero-shadowblade.png
```

### 7) `druid` — Grove Archdruid (`magenta`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/avatar-druid.jpg and create a 2x2 grid 2D RPG character sprite sheet (4 full-body poses in 4 equal quadrants) of the Grove Archdruid matching that reference. Keep exact face, antler/leaf crown, forest druid robes, and gnarled living-wood staff in all 4 poses. All 4 poses MUST face 3/4 RIGHT.
- Top-Left (IDLE): Serene combat stance holding the gnarled nature staff.
- Top-Right (WINDUP): Raising the nature staff high overhead summoning forest power.
- Bottom-Left (ATTACK): Slamming the staff forward/downward to the right casting nature magic, cloak billowing.
- Bottom-Right (HIT): Staggering backward in pain.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure bright magenta (#FF00FF) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-hero-druid.png
```

### 8) `monk` — Sunburst Monk (`green`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/avatar-monk.jpg and create a 2x2 grid 2D RPG character sprite sheet (4 full-body poses in 4 equal quadrants) of the Sunburst Monk matching that reference. Keep exact face, golden-orange martial arts gi, prayer beads, and glowing chi fists in all 4 poses. All 4 poses MUST face 3/4 RIGHT.
- Top-Left (IDLE): Balanced martial arts fighting stance with fists raised.
- Top-Right (WINDUP): Coiled low pulling right fist back to hip charging golden solar chi.
- Bottom-Left (ATTACK): Explosive flying forward palm/punch strike to the right with sash flying back.
- Bottom-Right (HIT): Recoiling backward absorbing a blow in martial guard.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure neon green (#00FF00) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-hero-monk.png
```

### 9) `chronomancer` — Starlight Sage (`magenta`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/avatar-chronomancer.jpg and create a 2x2 grid 2D RPG character sprite sheet (4 full-body poses in 4 equal quadrants) of the Starlight Sage Chronomancer matching that reference. Keep exact face, celestial teal-and-gold robes, floating chrono-ring/hourglass, and astral staff in all 4 poses. All 4 poses MUST face 3/4 RIGHT.
- Top-Left (IDLE): Regal levitating combat stance holding the starlight staff.
- Top-Right (WINDUP): Raising staff and open palm toward the sky channeling time magic.
- Bottom-Left (ATTACK): Thrusting staff and hand forward to the right unleashing celestial chronomancy.
- Bottom-Right (HIT): Recoiling backward in pain.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure bright magenta (#FF00FF) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-hero-chronomancer.png
```

### 10) `valkyrie` — Sky Lancer (`green`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/avatar-valkyrie.jpg and create a 2x2 grid 2D RPG character sprite sheet (4 full-body poses in 4 equal quadrants) of the Sky Lancer Valkyrie matching that reference. Keep exact face, white-and-gold winged armor, feathered angel wings, spear/lance, and shield in all 4 poses. All 4 poses MUST face 3/4 RIGHT.
- Top-Left (IDLE): Heroic winged warrior stance holding spear and shield.
- Top-Right (WINDUP): Wings flared wide, pulling the golden spear back overhead ready to thrust.
- Bottom-Left (ATTACK): Dynamic lunging spear thrust forward to the right with wings swept back.
- Bottom-Right (HIT): Recoiling backward behind shield in pain.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure neon green (#00FF00) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-hero-valkyrie.png
```

### 11) `alchemist` — Rune Warden (`magenta`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/avatar-alchemist.jpg and create a 2x2 grid 2D RPG character sprite sheet (4 full-body poses in 4 equal quadrants) of the Rune Warden Alchemist matching that reference. Keep exact face, alchemist coat, potion belt, and glowing emerald flask/launcher in all 4 poses. All 4 poses MUST face 3/4 RIGHT.
- Top-Left (IDLE): Ready combat stance holding a glowing alchemical flask.
- Top-Right (WINDUP): Pulling arm back overhead shaking a glowing volatile potion bottle.
- Bottom-Left (ATTACK): Dynamic forward throwing pitch to the right hurling the alchemical flask.
- Bottom-Right (HIT): Staggering backward shielding face in pain.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure bright magenta (#FF00FF) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-hero-alchemist.png
```

---

## 3. Ready-to-Paste Prompts — มอนสเตอร์ที่เหลือ 13 ตัว (อ้างอิง Path ตรง)

### 1) `goblin` — Goblin Raider (`magenta`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/cards/card-goblin.jpg and create a 2x2 grid 2D RPG monster sprite sheet (4 full-body poses in 4 equal quadrants) of the Goblin Raider matching that reference. Keep exact green skin, large pointed ears, leather gear, and jagged blade in all 4 poses. All 4 poses MUST face 3/4 LEFT.
- Top-Left (IDLE): Hunched sneaky combat stance gripping jagged blade.
- Top-Right (WINDUP): Crouching low pulling blade back over shoulder to strike.
- Bottom-Left (ATTACK): Wild forward lunging slash to the left swinging the jagged blade wide.
- Bottom-Right (HIT): Staggering backward flinching in pain.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure bright magenta (#FF00FF) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-monster-goblin.png
```

### 2) `crypt_lord` — Warden of Echoes (`green`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/cards/card-crypt-lord.jpg and create a 2x2 grid 2D RPG monster sprite sheet (4 full-body poses in 4 equal quadrants) of the Warden of Echoes spectral dark knight matching that reference. Keep exact dark steel armor, glowing cyan T-visor helmet, tattered cloak, and giant glowing cyan runic greatsword in all 4 poses. All 4 poses MUST face 3/4 LEFT.
- Top-Left (IDLE): Imposing knight stance gripping the glowing runic greatsword.
- Top-Right (WINDUP): Raising the giant glowing greatsword high overhead with both hands.
- Bottom-Left (ATTACK): Massive downward-forward greatsword cleave to the left with cloak whipping back.
- Bottom-Right (HIT): Staggering backward bracing against an impact.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure neon green (#00FF00) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-monster-crypt_lord.png
```

### 3) `yeti` — Frostmane Yeti (`green`)
```text
Read the art style from /Users/unknowss/Documents/GitHub/AENEAS/public/assets/cards/card-golem.jpg and create a 2x2 grid 2D RPG monster sprite sheet (4 full-body poses in 4 equal quadrants) of a massive Frostmane Yeti snow beast. Stylized high-fantasy painted RPG art: hulking snow-white furred beast with icy blue braided mane, jagged glacial ice horns, glowing frost eyes, and huge frozen clawed fists. All 4 poses MUST face 3/4 LEFT.
- Top-Left (IDLE): Hulking snow beast combat stance roaring slightly.
- Top-Right (WINDUP): Rearing up tall raising both giant icy fists high overhead.
- Bottom-Left (ATTACK): Crushing double-fist ground slam forward to the left.
- Bottom-Right (HIT): Recoiling backward shielding head in pain.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure neon green (#00FF00) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-monster-yeti.png
```

### 4) `ice_wraith` — Ice Wraith (`green`)
```text
Read the spectral art style from /Users/unknowss/Documents/GitHub/AENEAS/public/assets/cards/card-crypt-lord.jpg and create a 2x2 grid 2D RPG monster sprite sheet (4 full-body poses in 4 equal quadrants) of an Ice Wraith frost phantom. Stylized high-fantasy painted RPG art: floating tattered glacial-blue spectral cloak, jagged translucent ice-crystal shoulders, hollow hood with glowing cyan eyes, and sharp frost-clawed hands. All 4 poses MUST face 3/4 LEFT.
- Top-Left (IDLE): Eerie floating phantom stance with clawed hands poised.
- Top-Right (WINDUP): Rising upward spreading arms wide gathering crystalline ice shards.
- Bottom-Left (ATTACK): Swooping forward to the left slashing with icy claws and frost burst.
- Bottom-Right (HIT): Recoiling backward hunched in spectral pain.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure neon green (#00FF00) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-monster-ice_wraith.png
```

### 5) `rime_boss` — Rime Sovereign (`green`)
```text
Read the frost art style from /Users/unknowss/Documents/GitHub/AENEAS/public/assets/avatar-arcanist.jpg and create a 2x2 grid 2D RPG monster sprite sheet (4 full-body poses in 4 equal quadrants) of the Rime Sovereign frost boss. Stylized high-fantasy painted RPG art: towering armored glacial monarch with a tall jagged crystal ice crown, regal frost-plated cape, glowing ice eyes, and a giant crystalline frost halberd. All 4 poses MUST face 3/4 LEFT.
- Top-Left (IDLE): Majestic boss combat stance holding the frost halberd.
- Top-Right (WINDUP): Lifting the giant frost halberd high overhead channeling blizzard power.
- Bottom-Left (ATTACK): Sweeping massive halberd cleave forward to the left.
- Bottom-Right (HIT): Staggering backward in pain.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure neon green (#00FF00) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-monster-rime_boss.png
```

### 6) `siren` — Reef Siren (`magenta`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/avatar-tidecaller.jpg and create a 2x2 grid 2D RPG monster sprite sheet (4 full-body poses in 4 equal quadrants) of the Reef Siren sea sorceress matching that reference. Keep exact silver braided hair, pointed ears, turquoise coral tiara, teal-and-gold sea robes, shimmering aquatic tail/hem, and glowing swirling ocean orb in all 4 poses. All 4 poses MUST face 3/4 LEFT.
- Top-Left (IDLE): Levitating gracefully cradling the glowing swirling ocean water orb.
- Top-Right (WINDUP): Raising both arms and the ocean orb high overhead channeling a tidal surge.
- Bottom-Left (ATTACK): Leaning forward thrusting both hands to the left unleashing a crashing water wave.
- Bottom-Right (HIT): Recoiling backward shielding face in pain.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure bright magenta (#FF00FF) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-monster-siren.png
```

### 7) `sea_drake` — Coral Sea Drake (`green`)
```text
Read the dragon silhouette from /Users/unknowss/Documents/GitHub/AENEAS/public/assets/cards/card-drake.jpg and create a 2x2 grid 2D RPG monster sprite sheet (4 full-body poses in 4 equal quadrants) of the Coral Sea Drake ocean dragon, styled as an aquatic coral dragon: deep sapphire-and-aqua scales, vibrant pink-orange coral horns and dorsal fins, webbed aquatic dragon wings, glowing yellow eyes, and sweeping finned tail. All 4 poses MUST face 3/4 LEFT.
- Top-Left (IDLE): Hovering winged sea-dragon combat stance.
- Top-Right (WINDUP): Wings swept high back, neck arched and jaws opening to inhale glowing hydro energy.
- Bottom-Left (ATTACK): Lunging forward to the left with jaws wide open unleashing a hydro breath strike.
- Bottom-Right (HIT): Recoiling backward with wings tucked in pain.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure neon green (#00FF00) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-monster-sea_drake.png
```

### 8) `kraken_boss` — Abyssal Kraken (`green`)
```text
Read the fantasy boss painting style from /Users/unknowss/Documents/GitHub/AENEAS/public/assets/cards/card-ignis.jpg and create a 2x2 grid 2D RPG monster sprite sheet (4 full-body poses in 4 equal quadrants) of the Abyssal Kraken sea boss. Colossal deep-purple and abyssal-blue cephalopod monster with armored domed head, bioluminescent cyan markings, fierce glowing golden eyes, beak, and 6 thick suction-cupped tentacles. All 4 poses MUST face 3/4 LEFT.
- Top-Left (IDLE): Towering tentacled stance writhing menacingly.
- Top-Right (WINDUP): Rearing up raising multiple thick tentacles high overhead to slam.
- Bottom-Left (ATTACK): Whipping tentacles aggressively forward to the left in a crushing lash.
- Bottom-Right (HIT): Recoiling backward curled defensively in pain.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure neon green (#00FF00) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-monster-kraken_boss.png
```

### 9) `stalker` — Dune Stalker (`green`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/cards/card-stalker.jpg and create a 2x2 grid 2D RPG monster sprite sheet (4 full-body poses in 4 equal quadrants) of the Dune Stalker giant desert scorpion matching that reference. Keep exact dark armored obsidian carapace with glowing molten-orange seams, huge serrated pincer claws, and arching tail with dripping glowing molten-gold stinger in all 4 poses. All 4 poses MUST face 3/4 LEFT.
- Top-Left (IDLE): Menacing armored scorpion combat stance with claws raised and tail arched.
- Top-Right (WINDUP): Crouching low pulling stinger tail far back and opening giant pincers wide.
- Bottom-Left (ATTACK): Lunging forward to the left whipping the glowing stinger tail overhead to strike while snapping pincers.
- Bottom-Right (HIT): Recoiling backward curling legs and claws defensively.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure neon green (#00FF00) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-monster-stalker.png
```

### 10) `golem` — Sunstone Golem (`green`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/cards/card-golem.jpg and create a 2x2 grid 2D RPG monster sprite sheet (4 full-body poses in 4 equal quadrants) of the Sunstone Golem matching that reference. Keep exact cracked stone colossus body, glowing molten golden-orange core and seams, spiked sun halo behind head, golden rune rings around shoulders, and massive stone fists in all 4 poses. All 4 poses MUST face 3/4 LEFT.
- Top-Left (IDLE): Towering stone colossus combat stance.
- Top-Right (WINDUP): Raising massive glowing stone fist high overhead ready to crush.
- Bottom-Left (ATTACK): Colossal forward-downward fist smash to the left.
- Bottom-Right (HIT): Leaning back staggering from an impact.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure neon green (#00FF00) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-monster-golem.png
```

### 11) `pharaoh` — Pharaoh Lich (`green`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/cards/card-pharaoh.jpg and create a 2x2 grid 2D RPG monster sprite sheet (4 full-body poses in 4 equal quadrants) of the Pharaoh Lich matching that reference. Keep exact levitating mummy lich body, golden Nemes headdress with cobra crest, blazing golden sun halo behind head, glowing cyan eyes, royal blue-and-gold sash, and golden Ankh lightning staff in all 4 poses. All 4 poses MUST face 3/4 LEFT.
- Top-Left (IDLE): Levitating regal lich stance holding the golden Ankh staff.
- Top-Right (WINDUP): Raising the golden Ankh staff high overhead channeling cyan lightning.
- Bottom-Left (ATTACK): Thrusting staff and clawed hand forward to the left unleashing lightning curse magic.
- Bottom-Right (HIT): Recoiling backward in pain.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure neon green (#00FF00) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-monster-pharaoh.png
```

### 12) `drake` — Magma Drake (`green`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/cards/card-drake.jpg and create a 2x2 grid 2D RPG monster sprite sheet (4 full-body poses in 4 equal quadrants) of the Magma Drake volcanic dragon matching that reference. Keep exact black-obsidian scales cracked with glowing orange magma veins, huge tattered fiery bat-like wings, horned skull, and clawed talons in all 4 poses. All 4 poses MUST face 3/4 LEFT.
- Top-Left (IDLE): Hovering volcanic dragon combat stance.
- Top-Right (WINDUP): Wings swept high back, chest glowing bright orange inhaling fire.
- Bottom-Left (ATTACK): Lunging forward to the left with jaws roaring wide unleashing fire breath.
- Bottom-Right (HIT): Recoiling backward with wings flinching in pain.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure neon green (#00FF00) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-monster-drake.png
```

### 13) `ignis_boss` — Ignis, Obsidian Wyrm (`green`)
```text
Read the reference image at /Users/unknowss/Documents/GitHub/AENEAS/public/assets/cards/card-ignis.jpg and create a 2x2 grid 2D RPG monster sprite sheet (4 full-body poses in 4 equal quadrants) of Ignis, the Obsidian Wyrm Last Boss matching that reference. Keep exact colossal obsidian dragon design, blazing crown of horns, molten lava chest core, and enormous fiery wings in all 4 poses. All 4 poses MUST face 3/4 LEFT.
- Top-Left (IDLE): Colossal supreme dragon boss stance with wings spread majestically.
- Top-Right (WINDUP): Rearing skyward with fiery wings flared wide, charging apocalyptic magma breath.
- Bottom-Left (ATTACK): Sweeping forward to the left unleashing a torrent of molten flame and claw strike.
- Bottom-Right (HIT): Recoiling backward roaring in fury.
CRITICAL: Square 1:1 image, exact 2x2 grid, NO grid lines, NO text, NO labels, NO ground shadows, NO glow bleed. Flat uniform pure neon green (#00FF00) background.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/raw_sprites/raw-monster-ignis_boss.png
```

---

## 4. Ready-to-Paste Prompts — ฉากสนามประลอง 2.5D ที่เหลือ 4 ไบโอม (16:9)

> ใช้สไตล์มุมกล้องเดียวกับ `/Users/unknowss/Documents/GitHub/AENEAS/public/assets/arenas/arena-plains.jpg` และ `/Users/unknowss/Documents/GitHub/AENEAS/public/assets/arenas/arena-forest.jpg`

- **Tundra**:
```text
Match the exact 2.5D camera angle and painted storybook style of /Users/unknowss/Documents/GitHub/AENEAS/public/assets/arenas/arena-forest.jpg, and generate a wide 16:9 snowy glacier battle arena ("Frostpeak Tundra"). Elevated angled 2.5D perspective looking slightly down onto a wide elliptical snow-and-ice clearing in the center-lower area, encircled by frosted cobblestones and glowing ice crystals, with a subtle translucent compass-rune watermark etched in the center ice. Foreground (bottom 15%): icy turquoise brook with snowy stepping stones. Background (top 30%): snow-laden pine trees, jagged snowy mountain peaks, and shimmering emerald-violet aurora borealis in a crisp twilight sky. CRITICAL: Completely EMPTY arena — ZERO characters, ZERO monsters, ZERO UI, ZERO text.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/public/assets/arenas/arena-tundra.jpg
```

- **Coast**:
```text
Match the exact 2.5D camera angle and painted storybook style of /Users/unknowss/Documents/GitHub/AENEAS/public/assets/arenas/arena-plains.jpg, and generate a wide 16:9 sunlit coral cove battle arena ("Azure Coast"). Elevated angled 2.5D perspective looking slightly down onto a wide elliptical golden sandy clearing in the center-lower area, encircled by smooth sea-worn stones, coral, and seashells, with a subtle translucent compass-rune watermark etched in the sand. Foreground (bottom 15%): crystal-clear sparkling turquoise tidewater lapping over smooth stepping stones. Background (top 30%): dramatic coastal cliffs, ancient white-marble seaside ruins, palm trees, and sparkling azure ocean horizon under a bright sunny sky. CRITICAL: Completely EMPTY arena — ZERO characters, ZERO monsters, ZERO UI, ZERO text.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/public/assets/arenas/arena-coast.jpg
```

- **Desert**:
```text
Match the exact 2.5D camera angle and painted storybook style of /Users/unknowss/Documents/GitHub/AENEAS/public/assets/arenas/arena-plains.jpg, and generate a wide 16:9 ancient sandstone ruin battle arena ("Sunscorched Desert"). Elevated angled 2.5D perspective looking slightly down onto a wide elliptical golden sandstone courtyard in the center-lower area, encircled by weathered desert-stone blocks and carved obelisk fragments, with a subtle translucent sun-compass watermark etched in the stone floor. Foreground (bottom 15%): drifting golden sand dunes and cracked ancient flagstones. Background (top 30%): distant monumental pyramids, crumbling sandstone pillars, oasis palms, and warm sunset sky. CRITICAL: Completely EMPTY arena — ZERO characters, ZERO monsters, ZERO UI, ZERO text.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/public/assets/arenas/arena-desert.jpg
```

- **Volcano**:
```text
Match the exact 2.5D camera angle and painted storybook style of /Users/unknowss/Documents/GitHub/AENEAS/public/assets/arenas/arena-forest.jpg, and generate a wide 16:9 volcanic caldera battle arena ("Obsidian Caldera"). Elevated angled 2.5D perspective looking slightly down onto a wide elliptical dark basalt rock platform in the center-lower area, encircled by jagged obsidian stones with subtle glowing ember veins, with a faint glowing runic compass watermark etched in the center stone. Foreground (bottom 15%): glowing molten lava river with dark volcanic stepping stones. Background (top 30%): towering jagged volcanic peaks, glowing magma waterfalls, drifting embers, and dramatic crimson-smoky sky. CRITICAL: Completely EMPTY arena — ZERO characters, ZERO monsters, ZERO UI, ZERO text.
Save to: /Users/unknowss/Documents/GitHub/AENEAS/public/assets/arenas/arena-volcano.jpg
```

---

## 5. คำสั่งตัดทุกไฟล์ใน `raw_sprites/` เข้าเกมอัตโนมัติ

```bash
cd /Users/unknowss/Documents/GitHub/AENEAS
for f in raw_sprites/raw-*.png raw_sprites/raw-*.jpg; do
  [ -f "$f" ] || continue
  base=$(basename "$f" | sed -E 's/^raw-//; s/\.(png|jpg)$//')
  case "$base" in
    hero-pathfinder|hero-tidecaller|hero-druid|hero-chronomancer|hero-alchemist|monster-goblin|monster-siren)
      mode="magenta" ;;
    *)
      mode="green" ;;
  esac
  python3 scripts/slice_spritesheet.py "$f" "public/assets/sprites/sheet-${base}.png" "$mode"
done
```
