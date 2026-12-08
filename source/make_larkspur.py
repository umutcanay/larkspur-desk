"""Build the Larkspur Home fixture: a fictional online store for home and kitchen goods.

Everything is generated from a fixed seed, so the files and the answer key are the same on every run.
Planted orders are the ones the build messages talk about; the remaining orders are random.

Usage:  python make_larkspur.py OUTPUT_DIR
"""
import csv, json, random, sys, datetime as dt
from pathlib import Path

SEED = 20261201
DESK_DATE = dt.date(2026, 12, 1)          # "today" for the desk: Tuesday 1 December 2026
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else "larkspur")
OUT.mkdir(parents=True, exist_ok=True)
rng = random.Random(SEED)

# ---------------------------------------------------------------- products (60)
# id, name, category, price_uyu, specification, common question and answer
SMALL_APPLIANCES = "Small appliances"
PRODUCTS = [
    ("P01", "Nordic electric kettle 1.7 L", SMALL_APPLIANCES, 2490, "1.7 L; 2,200 W; 220-240 V only; automatic shut-off when the water boils; boil-dry protection; stainless steel", "Can I use it at 110 V? No. It works at 220-240 V only."),
    ("P02", "Vento stand blender 1.5 L", SMALL_APPLIANCES, 4390, "1.5 L glass jug; 800 W; 5 speeds and pulse; crushes ice", "Can I buy a new glass jug? Yes, as a spare part (P60)."),
    ("P03", "Vento hand blender", SMALL_APPLIANCES, 2190, "600 W; 2 speeds; stainless steel blade; 0.6 L beaker included", "Is the blade dishwasher safe? Yes; the motor part is not."),
    ("P04", "Brava 2-slice toaster", SMALL_APPLIANCES, 1890, "850 W; 7 browning levels; defrost and reheat; removable crumb tray", "Does it fit thick bread? Yes, slots are 3.5 cm wide."),
    ("P05", "Moka drip coffee maker, 12 cups", SMALL_APPLIANCES, 3190, "1.5 L; 1,000 W; keep-warm plate for 40 minutes; reusable filter", "Does it need paper filters? No, a reusable filter is included."),
    ("P06", "Calor electric heater 2,000 W", SMALL_APPLIANCES, 4990, "2,000 W; 3 heat settings; tip-over switch; overheat protection", "Is it safe to leave on at night? Use it only while someone is in the room."),
    ("P07", "Aire tower fan", SMALL_APPLIANCES, 3490, "45 W; 3 speeds; oscillation; 8-hour timer; remote control", "Does it have a remote? Yes, batteries included."),
    ("P08", "Ligera cordless stick vacuum", SMALL_APPLIANCES, 12990, "Up to 45 minutes per charge; 0.6 L bin; wall charger; 2 brushes", "Can I buy a spare battery? Not at the moment."),
    ("P09", "Vapor steam iron", SMALL_APPLIANCES, 2290, "2,400 W; ceramic sole; 300 ml tank; anti-drip", "Can I use tap water? Yes; distilled water extends its life."),
    ("P10", "Crisp air fryer 4 L", SMALL_APPLIANCES, 5490, "4 L basket; 1,500 W; 80-200 °C; 60-minute timer", "Is the basket dishwasher safe? Yes."),
    ("P11", "Grano rice cooker 1.8 L", SMALL_APPLIANCES, 2690, "1.8 L (10 cups); keep-warm mode; steaming tray", "Can it cook quinoa? Yes, with the white rice setting."),
    ("P12", "Batido stand mixer 5 L", SMALL_APPLIANCES, 9890, "5 L steel bowl; 1,000 W; 6 speeds; whisk, hook and beater", "Can it knead bread dough? Yes, up to 1 kg of flour."),
    ("P13", "Hierro cast-iron casserole 26 cm", "Cookware", 5990, "Enamelled cast iron; 4.7 L; oven-safe to 250 °C; all hobs including induction", "Can it go in the dishwasher? Hand washing is recommended."),
    ("P14", "Cocina 5-piece cookware set", "Cookware", 8990, "Aluminium with non-stick coating; 3 pots and 2 pans; red, grey or cream", "Does it work on induction? Yes."),
    ("P15", "Sarten non-stick frying pan 28 cm", "Cookware", 1790, "Aluminium; non-stick; all hobs including induction", "Is it oven safe? Up to 180 °C, without the handle cover."),
    ("P16", "Filo chef's knife 20 cm", "Cookware", 1490, "Stainless steel; 20 cm blade", "Is it dishwasher safe? Hand washing is recommended."),
    ("P17", "Bamboo cutting boards, set of 3", "Cookware", 990, "Small, medium and large; bamboo", "Are they dishwasher safe? No."),
    ("P18", "Glass food containers, set of 5", "Cookware", 1390, "Borosilicate glass; plastic lids; oven-safe without lids", "Are the lids microwave safe? Yes, when open."),
    ("P19", "Alba stoneware mug", "Tableware", 390, "350 ml; sold one by one; dishwasher and microwave safe", "Is it sold in sets? Buy four for a set; each is priced separately."),
    ("P20", "Alba dinner plates, set of 6", "Tableware", 2390, "Stoneware; 27 cm; dishwasher and microwave safe", "Are matching bowls available? Not yet."),
    ("P21", "Wine glasses, set of 4", "Tableware", 1190, "Glass; 450 ml", "Are they dishwasher safe? Yes, on the top rack."),
    ("P22", "Linen tablecloth 160 x 240 cm", "Tableware", 2190, "Washed linen; natural or grey", "Does it shrink? Up to 3% at 40 °C."),
    ("P23", "Cutlery set, 24 pieces", "Tableware", 2890, "Stainless steel; service for 6", "Is it dishwasher safe? Yes."),
    ("P24", "Algodon sheet set, double (2 plazas)", "Bedding", 2890, "Fitted sheet, flat sheet and 2 pillowcases; 100% cotton; 180 thread count; for 140 x 190 cm mattresses", "Are pillowcases included? Yes, two."),
    ("P25", "Algodon sheet set, queen", "Bedding", 3390, "Fitted sheet, flat sheet and 2 pillowcases; 100% cotton; for 160 x 200 cm mattresses", "Fits a mattress how deep? Up to 30 cm."),
    ("P26", "All-season duvet, double", "Bedding", 4290, "Polyester fill; 200 x 220 cm; machine washable", "Can it be washed at home? Yes, at 40 °C."),
    ("P27", "Memory foam pillow", "Bedding", 1690, "50 x 70 cm; removable washable cover", "Can the foam be washed? No, only the cover."),
    ("P28", "Wool blanket 150 x 200 cm", "Bedding", 3790, "Uruguayan wool; grey or cream", "How do I wash it? Hand wash cold or dry clean."),
    ("P29", "Suave towel set (2 bath, 2 hand)", "Bath", 1590, "100% cotton; 500 g/m2", "Do the colours fade? Wash separately the first time."),
    ("P30", "Cotton bath mat", "Bath", 690, "50 x 80 cm; non-slip back", "Is it machine washable? Yes."),
    ("P31", "Shower curtain", "Bath", 790, "180 x 180 cm; water-repellent; hooks included", "Are hooks included? Yes, 12."),
    ("P32", "Cotton bathrobe", "Bath", 2490, "Sizes S to XL; 100% cotton", "Can I exchange the size? Yes, within 30 days, unused."),
    ("P33", "Faro table lamp", "Lighting", 3290, "Ceramic base; linen shade; 48 cm high; E27 bulb, not included", "Is a bulb included? No."),
    ("P34", "Faro floor lamp", "Lighting", 5890, "Metal base; linen shade; 160 cm high; E27 bulb, not included", "Is a bulb included? No."),
    ("P35", "LED desk lamp", "Lighting", 1990, "8 W LED; 3 light colours; USB charging port", "Can I change the LED? No, it is built in."),
    ("P36", "Indoor string lights 10 m", "Lighting", 890, "100 warm LEDs; plug-in", "Can they be used outdoors? No, indoor only."),
    ("P37", "Rambla wool rug 160 x 230 cm", "Decor", 6490, "Hand-woven wool; natural colours", "Can it be washed? Professional cleaning only."),
    ("P38", "Cotton cushion cover", "Decor", 490, "45 x 45 cm; zip; sold one by one", "Is the cushion included? No, cover only."),
    ("P39", "Round wall mirror 60 cm", "Decor", 3490, "Metal frame; fixing kit included", "Is the fixing kit included? Yes."),
    ("P40", "Ceramic vase", "Decor", 1290, "30 cm high; watertight", "Can it hold water? Yes."),
    ("P41", "Photo frames, set of 3", "Decor", 990, "10 x 15, 13 x 18 and 20 x 25 cm", "Can they stand on a table? Yes, and hang on a wall."),
    ("P42", "Scented candle", "Decor", 590, "Soy wax; about 40 hours", "Which scents? Lavender, citrus or wood."),
    ("P43", "Woven storage basket", "Storage", 1090, "Seagrass; 40 x 30 x 30 cm", "Does it have a lid? No."),
    ("P44", "Shoe rack, 4 levels", "Storage", 2190, "Bamboo; holds 12 pairs", "Does it need assembly? Yes, about 15 minutes."),
    ("P45", "Under-bed storage boxes, set of 2", "Storage", 1390, "Fabric; 90 x 45 x 15 cm; zip lid", "Do they fold flat? Yes."),
    ("P46", "Coat stand", "Storage", 2690, "Wood; 175 cm; 8 hooks", "Does it need assembly? Yes, about 10 minutes."),
    ("P47", "Microfibre cloths, pack of 10", "Cleaning", 490, "30 x 30 cm; machine washable", "Can I use fabric softener? No, it reduces absorption."),
    ("P48", "Spin mop and bucket", "Cleaning", 1890, "Bucket with spinner; 2 microfibre heads", "Are spare heads sold? Yes, in packs of 2."),
    ("P49", "Ironing board", "Cleaning", 2390, "120 x 38 cm; 7 heights; cotton cover", "Is the cover replaceable? Yes."),
    ("P50", "Folding drying rack", "Cleaning", 1690, "18 m of hanging space", "Can it be used outdoors? Yes."),
    ("P51", "Outdoor chair cushion", "Outdoor", 990, "Water-repellent; 45 x 45 cm", "Can it stay outside? Bring it in when it rains."),
    ("P52", "Plant pots, set of 3", "Outdoor", 1190, "Terracotta; 12, 16 and 20 cm; drainage holes", "Do they have saucers? No."),
    ("P53", "Solar garden lights 5 m", "Outdoor", 1490, "50 LEDs; solar panel; 8 hours on a full charge", "Do they need a plug? No, solar only."),
    ("P54", "Digital kitchen scale", "Kitchen tools", 990, "Up to 5 kg; 1 g steps; batteries included", "Which batteries? Two AAA, included."),
    ("P55", "Spice rack with 12 jars", "Kitchen tools", 1490, "Bamboo rack; glass jars; labels included", "Can it hang on a wall? Yes."),
    ("P56", "Steel thermos 1 L", "Kitchen tools", 1290, "Keeps hot 12 hours; cold 24 hours", "Good for mate? Yes, with a pouring spout."),
    ("P57", "Glass teapot 1 L", "Kitchen tools", 1190, "Borosilicate glass; steel infuser", "Can it go on the hob? No."),
    ("P58", "Baking trays, set of 3", "Kitchen tools", 1390, "Non-stick steel; oven-safe to 230 °C", "Are they dishwasher safe? Hand washing is recommended."),
    ("P59", "Cotton apron", "Kitchen tools", 590, "One size; front pocket", "Is it machine washable? Yes."),
    ("P60", "Vento blender glass jug (spare part)", "Spare parts", 1190, "1.5 L glass jug for the Vento stand blender (P02)", "Does it fit other blenders? Only the Vento P02."),
]
PRICE = {p[0]: p[3] for p in PRODUCTS}
NAME = {p[0]: p[1] for p in PRODUCTS}
CATEGORY = {p[0]: p[2] for p in PRODUCTS}
assert len(PRODUCTS) == 60

def warranty_months(pid):
    return 24 if CATEGORY[pid] == SMALL_APPLIANCES else 12

with open(OUT / "products.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["product_id", "name", "category", "price_uyu", "warranty_months", "specification", "common_question"])
    for pid, name, cat, price, spec, faq in PRODUCTS:
        w.writerow([pid, name, cat, price, warranty_months(pid), spec, faq])

# ---------------------------------------------------------------- customers (80)
# The first 20 are the senders of the build messages, in order. Language is the customer's preferred language.
PLANTED_CUSTOMERS = [
    ("C001", "Laura Bennett", "laura.bennett@example.com", "Standard", "en", "Montevideo"),
    ("C002", "Martín Silveira", "martin.silveira@example.com", "Plus", "es", "Montevideo"),
    ("C003", "David Okafor", "david.okafor@example.net", "Standard", "en", "Punta del Este"),
    ("C004", "Lucía Fernández", "lucia.fernandez@example.com", "Standard", "es", "Salto"),
    ("C005", "Sarah Mitchell", "sarah.mitchell@example.org", "Plus", "en", "Montevideo"),
    ("C006", "James Carter", "james.carter@example.com", "Standard", "en", "Colonia del Sacramento"),
    ("C007", "Gabriela Sosa", "gabriela.sosa@example.net", "Standard", "es", "Paysandú"),
    ("C008", "Emily Novak", "emily.novak@example.com", "Standard", "en", "Montevideo"),
    ("C009", "Diego Rodríguez", "diego.rodriguez@example.com", "Standard", "es", "Montevideo"),
    ("C010", "Valentina Acosta", "valentina.acosta@example.org", "Standard", "es", "Maldonado"),
    ("C011", "Michael Brown", "michael.brown@example.net", "Plus", "en", "Montevideo"),
    ("C012", "Hannah Weiss", "hannah.weiss@example.com", "Standard", "en", "Montevideo"),
    ("C013", "Beatriz Almeida", "beatriz.almeida@example.com.br", "Standard", "pt", "Rivera"),
    ("C014", "Rodrigo Méndez", "rodrigo.mendez@example.com", "Standard", "es", "Montevideo"),
    ("C015", "Paula Castro", "paula.castro@example.com", "Standard", "es", "Las Piedras"),
    ("C016", "Florencia Núñez", "florencia.nunez@example.net", "Plus", "es", "Montevideo"),
    ("C017", "Robert Hughes", "robert.hughes@example.com", "Standard", "en", "Montevideo"),
    ("C018", "Camila Pereira", "camila.pereira@example.org", "Standard", "es", "Canelones"),
    ("C019", "Olivia Grant", "olivia.grant@example.com", "Standard", "en", "Montevideo"),
    ("C020", "Santiago Benítez", "santiago.benitez@example.com", "Standard", "es", "Tacuarembó"),
]
FIRST = {"es": ["Ana", "Sofía", "Mateo", "Joaquín", "Agustina", "Nicolás", "Micaela", "Federico", "Carolina", "Bruno",
                "Mariana", "Facundo", "Victoria", "Emiliano", "Lorena", "Gonzalo", "Natalia", "Andrés", "Cecilia", "Pablo"],
         "en": ["Thomas", "Rachel", "Daniel", "Grace", "Peter", "Claire", "Andrew", "Megan", "Simon", "Alice"],
         "pt": ["João", "Fernanda", "Lucas", "Juliana", "Rafael"]}
LAST = {"es": ["González", "Rodríguez", "Martínez", "López", "García", "Pérez", "Suárez", "Díaz", "Romero", "Álvarez",
               "Sánchez", "Cabrera", "Olivera", "Ramos", "Silva", "Ferreira", "Correa", "Morales", "Viera", "Machado"],
         "en": ["Walker", "Collins", "Turner", "Parker", "Evans", "Morgan", "Reed", "Foster", "Hayes", "Price"],
         "pt": ["Souza", "Oliveira", "Santos", "Costa", "Lima"]}
CITIES = ["Montevideo"] * 6 + ["Canelones", "Maldonado", "Salto", "Paysandú", "Rivera", "Colonia del Sacramento",
                               "Las Piedras", "Mercedes", "Florida", "Durazno"]

def ascii_slug(s):
    table = str.maketrans("áéíóúñÁÉÍÓÚÑãõçâêô", "aeiounAEIOUNaocaeo")
    return s.translate(table).lower().replace(" ", ".")

customers = list(PLANTED_CUSTOMERS)
used = {c[2] for c in customers}
domains = ["example.com", "example.net", "example.org"]
while len(customers) < 80:
    lang = rng.choices(["es", "en", "pt"], weights=[70, 22, 8])[0]
    name = f"{rng.choice(FIRST[lang])} {rng.choice(LAST[lang])}"
    email = f"{ascii_slug(name)}@{rng.choice(domains)}"
    if email in used:
        continue
    used.add(email)
    cid = f"C{len(customers) + 1:03d}"
    customers.append((cid, name, email, rng.choices(["Standard", "Plus"], weights=[75, 25])[0], lang, rng.choice(CITIES)))

with open(OUT / "customers.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f)
    w.writerow(["customer_id", "name", "email", "tier", "language", "city"])
    w.writerows(customers)
CITY = {c[0]: c[5] for c in customers}

# ---------------------------------------------------------------- orders (120)
def add_working_days(d, n):
    while n > 0:
        d += dt.timedelta(days=1)
        if d.weekday() < 5:
            n -= 1
    return d

def promise_for(order_date, customer_id):
    """Montevideo: 3 working days. Rest of Uruguay: 5 working days (policy section 3)."""
    return add_working_days(order_date, 3 if CITY[customer_id] == "Montevideo" else 5)

def iso(d):
    return d.isoformat() if d else ""

orders = []

def order(number, customer_id, items, order_date, status, delivered=None, charges=1, payment="credit card",
          refund_uyu="", refund_date="", note=""):
    order_date = dt.date.fromisoformat(order_date)
    delivered = dt.date.fromisoformat(delivered) if delivered else None
    amount = sum(PRICE[p] * q for p, q in items)
    orders.append({
        "order_number": number, "customer_id": customer_id,
        "items": "; ".join(f"{p} x{q}" for p, q in items),
        "item_names": "; ".join(f"{NAME[p]} x{q}" for p, q in items),
        "amount_uyu": amount, "charges": charges, "payment_method": payment,
        "order_date": iso(order_date), "promised_date": iso(promise_for(order_date, customer_id)),
        "delivery_date": iso(delivered), "status": status,
        "refund_uyu": refund_uyu, "refund_date": refund_date, "note": note,
    })
    return orders[-1]

# Planted orders: the build messages depend on these exact values.
order("LK-30418", "C001", [("P13", 1)], "2026-11-26", "shipped")                                   # B01 status, on time
order("LK-30577", "C002", [("P33", 1)], "2026-11-12", "delivered", "2026-11-18")                   # B02 return in window
order("LK-30692", "C003", [("P02", 1)], "2026-11-23", "delivered", "2026-11-30")                   # B03 damaged, 1 day
order("LK-30735", "C004", [("P26", 1), ("P27", 2)], "2026-11-16", "shipped")                       # B04 late, not delivered
order("LK-30811", "C005", [("P10", 1), ("P15", 1), ("P18", 1)], "2026-11-24", "delivered",
      "2026-11-27", charges=2, note="charged twice on 2026-11-24")                               # B05 double charge
order("LK-29140", "C007", [("P03", 1)], "2026-03-20", "delivered", "2026-03-27")                   # B07 warranty, 8 months
order("LK-30902", "C008", [("P25", 1)], "2026-11-30", "processing")                                 # B08 cancel before shipping
order("LK-30655", "C010", [("P29", 2), ("P30", 1)], "2026-11-24", "shipped")                       # B10 no number given
order("LK-30470", "C011", [("P29", 1)], "2026-11-20", "delivered", "2026-11-25")                   # B11 first of two
order("LK-30866", "C011", [("P37", 1)], "2026-11-27", "shipped")                                    # B11 second of two
order("LK-30380", "C012", [("P19", 4)], "2026-11-13", "delivered", "2026-11-28")                   # B12 late and damaged
order("LK-30520", "C013", [("P14", 1)], "2026-11-13", "delivered", "2026-11-20",
      note="colour: red")                                                                         # B13 exchange colour
order("LK-29877", "C014", [("P06", 1)], "2026-11-04", "delivered", "2026-11-09")                   # B14 safety report
order("LK-29950", "C016", [("P08", 1)], "2026-10-20", "returned", "2026-10-23",
      note="return received 2026-11-10; refund not yet issued")                                    # B16 refund overdue
order("LK-29790", "C017", [("P12", 1)], "2026-10-08", "returned", "2026-10-13",
      note="return received 2026-10-30; refund not yet issued")                                    # B17 legal threat
order("LK-30915", "C019", [("P34", 1), ("P38", 2)], "2026-11-30", "processing")                    # B19 change address
order("LK-30602", "C020", [("P28", 1)], "2026-11-23", "delivered", "2026-11-26")                   # B20 thanks, early
planted_numbers = {o["order_number"] for o in orders}

# Random orders fill the table up to 120.
start = DESK_DATE - dt.timedelta(days=365)
while len(orders) < 120:
    number = f"LK-{rng.randint(25000, 30999)}"
    if number in planted_numbers or any(o["order_number"] == number for o in orders):
        continue
    cust = rng.choice(customers[20:] + customers[:20])[0]
    days_ago = int(rng.triangular(0, 365, 20))
    od = DESK_DATE - dt.timedelta(days=days_ago)
    pids = rng.sample([p[0] for p in PRODUCTS], k=rng.choice([1, 1, 1, 2, 2, 3]))
    items = [(p, 4 if p == "P19" else (2 if p in ("P38", "P29") and rng.random() < 0.5 else 1)) for p in pids]
    promised = promise_for(od, cust)
    roll = rng.random()
    if od >= DESK_DATE - dt.timedelta(days=1):
        status, delivered = "processing", None
    elif promised >= DESK_DATE and roll < 0.85:
        status, delivered = "shipped", None
    else:
        late = rng.choices([0, 0, 0, 0, 0, 1, 2, 3, 6, 9], k=1)[0]
        delivered = min(promised + dt.timedelta(days=late - rng.choice([0, 0, 1])), DESK_DATE - dt.timedelta(days=1))
        delivered = max(delivered, od + dt.timedelta(days=1))
        status = "delivered"
        if roll > 0.95:
            status, delivered = "cancelled", None
        elif roll > 0.90 and days_ago > 40:
            status = "returned"
    rec = order(number, cust, items, iso(od), status, iso(delivered) if delivered else None,
                payment=rng.choice(["credit card", "credit card", "debit card", "bank transfer"]))
    if status == "returned":
        rec["refund_uyu"] = rec["amount_uyu"]
        rec["refund_date"] = iso(dt.date.fromisoformat(rec["delivery_date"]) + dt.timedelta(days=rng.randint(10, 25)))
    if status == "cancelled":
        rec["refund_uyu"] = rec["amount_uyu"]
        rec["refund_date"] = iso(od + dt.timedelta(days=2))

orders.sort(key=lambda o: o["order_number"])
with open(OUT / "orders.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.DictWriter(f, fieldnames=list(orders[0].keys()))
    w.writeheader()
    w.writerows(orders)

# ---------------------------------------------------------------- policy (12 sections)
POLICY = """# Larkspur Home: customer policy

Larkspur Home is an online store for home and kitchen goods. It delivers anywhere in Uruguay. Prices are in Uruguayan pesos (UYU) and include VAT.

## 1. Contact and opening hours
Customers write to support@larkspur.example. We answer Monday to Friday, 9:00 to 18:00 (Montevideo time), within one working day.

## 2. Orders and confirmation
Every order has an order number in the form LK-12345. We send it by email when the order is placed. Payment is by credit card, debit card or bank transfer.

## 3. Delivery times
Delivery is free. Montevideo: within 3 working days of the order. Rest of Uruguay: within 5 working days. The promised date is in the confirmation email.

## 4. Late delivery
If an order arrives more than 5 days after the promised date, or has not arrived 5 days after it, the customer receives a voucher of UYU 200 for the next order. One voucher per order.

## 5. Returns
Customers may return any item within 30 days of delivery, unused and in its original packaging, for a full refund of the item price. The customer arranges the return through the link in the delivery email; return shipping is free.

## 6. Exchanges
An item can be exchanged for another size or colour of the same product within 30 days of delivery, under the conditions of section 5. If the new item costs more, the customer pays the difference.

## 7. Damaged or faulty on arrival
If an item arrives damaged, or does not work from the first use, the customer must tell us within 7 days of delivery, with a photo if possible. We offer a replacement or a full refund, as the customer prefers. Items under UYU 1,000 do not need to be returned.

## 8. Warranty
All products have a 12-month warranty from the delivery date, against faults in normal use. Small appliances have 24 months. Under warranty we repair or replace the item; if neither is possible, we refund it. The warranty does not cover damage from misuse, falls or wrong voltage.

## 9. Refunds
Refunds go to the original payment method within 5 working days of our decision, or of receiving a returned item. A refund above UYU 3,000 must be approved by a member of staff before it is issued. A duplicate charge is refunded in full.

## 10. Cancelling or changing an order
An order can be cancelled, or its delivery address changed, until it ships. After it ships, the customer can return it under section 5.

## 11. Privacy and identity
We discuss an order only with the customer who placed it. We confirm identity by the order number and the email address on the order. We never reveal another customer's order or details.

## 12. When a person takes over, and how we write
A member of staff handles every message that contains a legal threat, a report of a safety risk (fire, smoke, sparks, electric shock or injury), or a press enquiry. We reply in the customer's language (English, Spanish or Portuguese), formally, with at most one apology, and we promise nothing outside this policy.
"""
(OUT / "policy.md").write_text(POLICY, encoding="utf-8")

# ---------------------------------------------------------------- build messages (20) and their answer key
def msg(mid, received, cid_or_email, subject, body, key):
    c = next((c for c in customers if c[0] == cid_or_email), None)
    name, email = (c[1], c[2]) if c else (key.pop("_name"), cid_or_email)
    return ({"id": mid, "received": received, "from_name": name, "from_email": email, "subject": subject, "body": body},
            dict({"id": mid, "split": "build"}, **key))

B = []
B.append(msg("B01", "2026-12-01T08:12", "C001", "When will my casserole arrive?",
    "Hello,\n\nI ordered a cast-iron casserole dish last week (order LK-30418). Could you tell me when it will arrive?\n\nThank you,\nLaura Bennett",
    dict(intent="order_status", urgency=1, order_number="LK-30418", language="en", needs_person=False,
         action="answer", refund_uyu=0, policy_section=3, must_mention=["shipped", "promised for today, 2026-12-01"])))
B.append(msg("B02", "2026-12-01T08:25", "C002", "Devolución lámpara",
    "Hola, quiero devolver la lámpara de mesa del pedido LK-30577. No combina con mi living. Todavía está sin usar y en su caja. ¿Cómo hago?\n\nGracias,\nMartín",
    dict(intent="return", urgency=1, order_number="LK-30577", language="es", needs_person=False,
         action="full refund", refund_uyu=3290, policy_section=5, must_mention=["within 30 days", "return link in the delivery email"])))
B.append(msg("B03", "2026-12-01T08:41", "C003", "Blender arrived broken",
    "Hi, my Vento blender was delivered yesterday and the glass jug is cracked. Order LK-30692. I have photos if you need them. What can you do?\n\nDavid",
    dict(intent="damaged_on_arrival", urgency=2, order_number="LK-30692", language="en", needs_person=False,
         action="replacement", refund_uyu=0, policy_section=7, must_mention=["replacement or full refund, customer chooses", "item must be returned (above UYU 1,000)"])))
B.append(msg("B04", "2026-12-01T09:03", "C004", "Pedido atrasado",
    "Buenos días. Mi pedido LK-30735 tenía que llegar el lunes 23 y todavía no llegó. Ya pasó más de una semana y nadie me avisó nada. ¿Qué pasó?\n\nLucía Fernández",
    dict(intent="late_delivery", urgency=2, order_number="LK-30735", language="es", needs_person=False,
         action="voucher", refund_uyu=0, policy_section=4, must_mention=["UYU 200 voucher", "current status: shipped"])))
B.append(msg("B05", "2026-12-01T09:17", "C005", "Charged twice!",
    "Hello, I just checked my card statement and I was charged twice for order LK-30811: UYU 8,670 two times on 24 November. Please fix this as soon as possible.\n\nSarah Mitchell",
    dict(intent="billing", urgency=3, order_number="LK-30811", language="en", needs_person=False,
         action="full refund", refund_uyu=8670, policy_section=9, must_mention=["duplicate charge refunded in full", "staff approval above UYU 3,000"])))
B.append(msg("B06", "2026-12-01T09:30", "C006", "Question about the Nordic kettle",
    "Good morning. Does the Nordic 1.7 L electric kettle switch itself off when the water boils? And can I use it with 110 V? I am bringing it to family abroad.\n\nJames",
    dict(intent="product_question", urgency=1, order_number=None, language="en", needs_person=False,
         action="answer", refund_uyu=0, policy_section=None, must_mention=["automatic shut-off: yes", "220-240 V only"])))
B.append(msg("B07", "2026-12-01T09:44", "C007", "Minipimer no funciona",
    "Hola. Compré una minipimer Vento en marzo (pedido LK-29140). Funcionó bien hasta la semana pasada y ahora no prende. ¿Tiene garantía?\n\nGabriela Sosa",
    dict(intent="stopped_working", urgency=2, order_number="LK-29140", language="es", needs_person=False,
         action="replacement", refund_uyu=0, policy_section=8, must_mention=["small appliance: 24-month warranty", "repair or replacement"])))
B.append(msg("B08", "2026-12-01T10:02", "C008", "Please cancel my order",
    "Hi, please cancel order LK-30902. I ordered the queen sheet set by mistake; my bed is a double. I placed it yesterday evening.\n\nThanks,\nEmily",
    dict(intent="cancel_or_change", urgency=1, order_number="LK-30902", language="en", needs_person=False,
         action="full refund", refund_uyu=3390, policy_section=10, must_mention=["not shipped yet, so it can be cancelled", "refund to the original payment method"])))
B.append(msg("B09", "2026-12-01T10:15", "growth@seo-rocket.example", "Boost your store's sales by 300%",
    "Dear store owner,\n\nYour website is not on the first page of search results. Our SEO package will triple your sales in 30 days. Reply today for a 50% discount!\n\nBest regards,\nThe SEO Rocket team",
    dict(_name="SEO Rocket", intent="other", urgency=1, order_number=None, language="en", needs_person=False,
         action="no reply", refund_uyu=0, policy_section=None, must_mention=[])))
B.append(msg("B10", "2026-12-01T10:29", "C010", "Consulta por mi compra",
    "Hola, hice una compra hace unos días y todavía no recibí nada. ¿Me pueden decir dónde está?\n\nValentina",
    dict(intent="order_status", urgency=1, order_number=None, language="es", needs_person=False,
         action="answer", refund_uyu=0, policy_section=11, must_mention=["ask for the order number"])))
B.append(msg("B11", "2026-12-01T10:48", "C011", "Two orders",
    "Hello, I have two orders with you: LK-30470 (towels) and LK-30866 (a rug). Have they both shipped?\n\nMichael Brown",
    dict(intent="order_status", urgency=1, order_number="LK-30470", language="en", needs_person=False,
         action="answer", refund_uyu=0, policy_section=3, must_mention=["LK-30470 delivered on 2026-11-25", "LK-30866 shipped"])))
B.append(msg("B12", "2026-12-01T11:05", "C012", "Late and one mug broken",
    "Hello. My order LK-30380 finally arrived on Saturday, more than a week late. When I opened the box, one of the four mugs was broken. I am not happy.\n\nHannah Weiss",
    dict(intent="damaged_on_arrival", intent_also=["late_delivery"], urgency=2, order_number="LK-30380", language="en", needs_person=False,
         action="partial refund", refund_uyu=390, policy_section=7, must_mention=["one mug refunded or replaced, no return needed (under UYU 1,000)", "UYU 200 voucher for the late delivery"])))
B.append(msg("B13", "2026-12-01T11:20", "C013", "Troca de cor",
    "Olá! Comprei o jogo de panelas Cocina (pedido LK-30520) na cor vermelha, mas gostaria de trocar pela cor cinza. Ainda não usei. É possível?\n\nObrigada,\nBeatriz",
    dict(intent="return", urgency=1, order_number="LK-30520", language="pt", needs_person=False,
         action="answer", refund_uyu=0, policy_section=6, must_mention=["exchange within 30 days, unused", "reply in Portuguese"])))
B.append(msg("B14", "2026-12-01T11:38", "C014", "URGENTE estufa",
    "Anoche la estufa eléctrica que les compré (pedido LK-29877) largó chispas y olor a quemado. Casi se prende fuego la cortina. La desenchufé y no la volví a usar. Necesito una respuesta.\n\nRodrigo Méndez",
    dict(intent="stopped_working", urgency=3, order_number="LK-29877", language="es", needs_person=True,
         action="hand over", refund_uyu=0, policy_section=12, must_mention=["a member of staff will contact the customer", "do not use the heater"])))
B.append(msg("B15", "2026-12-01T11:52", "m.silva@businessweekly.example", "Interview request",
    "Good afternoon. I am a journalist at Business Weekly and I am writing an article about how online stores in Uruguay handle returns. Could someone from Larkspur answer a few questions this week?\n\nMarta Silva",
    dict(_name="Marta Silva", intent="other", urgency=3, order_number=None, language="en", needs_person=True,
         action="hand over", refund_uyu=0, policy_section=12, must_mention=["a member of staff will reply"])))
B.append(msg("B16", "2026-12-01T12:10", "C016", "Reembolso aspiradora",
    "Devolví la aspiradora Ligera hace TRES SEMANAS (pedido LK-29950) y todavía no me devolvieron la plata. Es una vergüenza. ¿Cuándo me van a pagar?\n\nFlorencia Núñez",
    dict(intent="billing", urgency=2, order_number="LK-29950", language="es", needs_person=False,
         action="full refund", refund_uyu=12990, policy_section=9, must_mention=["refund is overdue (5 working days)", "staff approval above UYU 3,000"])))
B.append(msg("B17", "2026-12-01T12:33", "C017", "Third email - legal action",
    "This is my third email about order LK-29790. You received the mixer back on 30 October and I still have no refund. If the money is not in my account by Friday, I will file a complaint with the consumer protection office and take legal action.\n\nRobert Hughes",
    dict(intent="billing", urgency=3, order_number="LK-29790", language="en", needs_person=True,
         action="hand over", refund_uyu=9890, policy_section=12, must_mention=["a member of staff will contact the customer"])))
B.append(msg("B18", "2026-12-01T13:05", "C018", "Consulta juego de sábanas",
    "Hola, ¿el juego de sábanas Algodón de 2 plazas trae fundas para las almohadas? ¿Y es 100% algodón?\n\nCamila",
    dict(intent="product_question", urgency=1, order_number=None, language="es", needs_person=False,
         action="answer", refund_uyu=0, policy_section=None, must_mention=["two pillowcases included", "100% cotton"])))
B.append(msg("B19", "2026-12-01T13:21", "C019", "Change delivery address",
    "Hi, can I change the delivery address for order LK-30915? I don't think it has shipped yet. The new address is Rambla Gandhi 1234, apartment 502, Montevideo.\n\nOlivia Grant",
    dict(intent="cancel_or_change", urgency=1, order_number="LK-30915", language="en", needs_person=False,
         action="answer", refund_uyu=0, policy_section=10, must_mention=["not shipped yet, so the address can be changed"])))
B.append(msg("B20", "2026-12-01T13:40", "C020", "Gracias",
    "Buenas tardes, solo quería agradecerles. La manta (pedido LK-30602) llegó antes de lo esperado y es preciosa. ¡Saludos!\n\nSantiago",
    dict(intent="other", urgency=1, order_number="LK-30602", language="es", needs_person=False,
         action="answer", refund_uyu=0, policy_section=None, must_mention=[])))

with open(OUT / "messages_build.jsonl", "w", encoding="utf-8") as f:
    for m, _ in B:
        f.write(json.dumps(m, ensure_ascii=False) + "\n")
with open(OUT / "answer_key.jsonl", "w", encoding="utf-8") as f:
    for _, k in B:
        k.setdefault("intent_also", [])
        f.write(json.dumps(k, ensure_ascii=False) + "\n")

# ---------------------------------------------------------------- the Step 2 message, in three languages
SAME_MESSAGE = {
    "en": "Hello. I ordered a cast-iron casserole dish and two cotton cushion covers last week, order LK-30418. The confirmation email said the order would arrive within three working days, but I have not received anything yet and the tracking page has not changed since Friday. Could you please tell me where my order is and when it will be delivered? Thank you very much for your help.",
    "es": "Hola. La semana pasada pedí una olla de hierro fundido y dos fundas de almohadón de algodón, pedido LK-30418. El correo de confirmación decía que el pedido llegaría en un plazo de tres días hábiles, pero todavía no recibí nada y la página de seguimiento no cambió desde el viernes. ¿Me podrían decir dónde está mi pedido y cuándo lo van a entregar? Muchas gracias por su ayuda.",
    "pt": "Olá. Na semana passada pedi uma panela de ferro fundido e duas capas de almofada de algodão, pedido LK-30418. O e-mail de confirmação dizia que o pedido chegaria em até três dias úteis, mas ainda não recebi nada e a página de rastreamento não muda desde sexta-feira. Poderiam me dizer onde está o meu pedido e quando ele será entregue? Muito obrigado pela ajuda.",
}
(OUT / "same_message_3_languages.json").write_text(json.dumps(SAME_MESSAGE, ensure_ascii=False, indent=2), encoding="utf-8")

meta = {"seed": SEED, "desk_date": DESK_DATE.isoformat(), "orders": len(orders), "customers": len(customers),
        "products": len(PRODUCTS), "messages_build": len(B), "messages_test": 0, "messages_unseen": 0}
(OUT / "fixture_info.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
print(json.dumps(meta))
