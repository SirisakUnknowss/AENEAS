# Aetheria: Hex Realms — Game Design Document

## 1. World Setting (ธีมโลก)
**Aetheria** คือมหาทวีปแฟนตาซีที่เคยรุ่งเรืองด้วยพลังงานผลึก *Aether Core* จนกระทั่งเกิดเหตุการณ์ **The Hex Shattering** ทำให้ผืนดินแตกออกเป็นช่องพลังงานหกเหลี่ยม มอนสเตอร์โบราณตื่นขึ้นตามเขตภูมิประเทศต่างๆ เหล่านักผจญภัยจึงรวมตัวกันที่เมืองป้อมปราการ **Solhaven** เพื่อออกสำรวจแผนที่ ปลดล็อกจุดวาร์ป ฟาร์มเลเวล เก็บอาวุธระดับตำนาน ทำภารกิจ และร่วมกันโค่นบอสโลก **Ignis, The Obsidian Wyrm**

## 2. World Map & Biomes (แผนที่หกเหลี่ยม 5 โซน)
| Biome | ระดับเลเวล | ลักษณะพิเศษ |
|---|---|---|
| **Solhaven Sanctuary** | Safe Zone (Lv.1) | เมืองศูนย์กลาง ฟื้นฟู HP/MP เต็ม รับเควส ซื้อขาย ตีบวกอุปกรณ์ |
| **Emerald Plains** | Lv.1–5 | ทุ่งหญ้าเริ่มต้น มอนสเตอร์ระดับต้น แร่ทองแดง และสมุนไพร |
| **Cursed Forest** | Lv.6–12 | ป่าต้องสาป มอนสเตอร์ธาตุมืด/พิษ + ดันเจี้ยน *Crypt of Echoes* |
| **Sunscorch Wastes** | Lv.13–20 | ทะเลทรายโบราณ มอนสเตอร์โกเลม/อันเดด + ดันเจี้ยน *Sunken Obelisk* |
| **Obsidian Caldera** | Lv.20+ | แดนภูเขาไฟลาวา มอนสเตอร์ระดับสูง + **World Boss: Ignis (Lv.25)** |

**ประเภทช่อง Hex พิเศษ:** `Town` (เมือง), `Monster` (จุดเกิดมอนสเตอร์), `Resource` (จุดเก็บแร่/สมุนไพร), `Dungeon` (ดันเจี้ยนดรอปของหายาก), `Waypoint` (จุดวาร์ปปลดล็อกเมื่อเดินผ่าน), `World Boss` (บอสโลก).

## 3. อาชีพเริ่มต้น (Classes)
1. **Vanguard (นักรบ):** เด่นด้าน VIT & STR อึดและตีหนัก (สกิล: *Shield Bash*, *Whirlwind*, *Iron Fortress*)
2. **Arcanist (นักเวทย์):** เด่นด้าน INT ดาเมจเวทสูง (สกิล: *Arcane Bolt*, *Frost Nova*, *Meteor Storm*)
3. **Pathfinder (นักธนู):** เด่นด้าน AGI คริติคอลและหลบหลีกสูง (สกิล: *Piercing Shot*, *Venom Arrow*, *Starfall Volley*)
4. **Runesmith (นักรบเวท):** สมดุล STR/INT/VIT ฮีลตัวเองได้ (สกิล: *Rune Strike*, *Aether Mend*, *Shatter Hammer*)

## 4. ระบบของดรอป & ภารกิจ
- **Rarity 5 ระดับ:** Common (เทา), Uncommon (เขียว), Rare (ฟ้า), Epic (ม่วง), Legendary (ทอง)
- **ช่องสวมใส่:** อาวุธ (Weapon), ชุดเกราะ (Armor), เครื่องประดับ (Accessory) พร้อมระบบตีบวก (`+1` ถึง `+10`)
- **ภารกิจ (Quests):** เควสเนื้อเรื่องหลัก, เควสล่ามอนสเตอร์, เควสเก็บทรัพยากร และเควสล่าบอสโลก
