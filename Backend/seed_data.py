"""
Seed script to populate the database with sample data.
Run: python -m app.scripts.seed_data
"""
from app.db.session import SessionLocal
from app.db import models
from app.core.security import get_password_hash
from datetime import datetime, timedelta
import random

def seed():
    db = SessionLocal()
    try:
        # Check if already seeded
        if db.query(models.User).first():
            print("Database already seeded. Skipping.")
            return

        # Stores
        stores = [
            models.Store(name="Downtown Pharmacy", address="123 Main St", city="New York", phone="555-0101"),
            models.Store(name="Westside Health Hub", address="456 Oak Ave", city="New York", phone="555-0102"),
            models.Store(name="Uptown Care Center", address="789 Elm Blvd", city="New York", phone="555-0103"),
        ]
        db.add_all(stores)
        db.flush()

        # Users
        users = [
            models.User(username="admin", email="admin@pharmaops.com", full_name="Dr. Sarah Chen",
                        hashed_password=get_password_hash("admin123"), role=models.UserRole.admin),
            models.User(username="supervisor", email="sup@pharmaops.com", full_name="James Wilson",
                        hashed_password=get_password_hash("super123"), role=models.UserRole.supervisor, store_id=stores[0].id),
            models.User(username="pharmacist", email="pharm@pharmaops.com", full_name="Dr. Priya Sharma",
                        hashed_password=get_password_hash("pharm123"), role=models.UserRole.pharmacist, store_id=stores[0].id),
            models.User(username="sales", email="sales@pharmaops.com", full_name="Mike Johnson",
                        hashed_password=get_password_hash("sales123"), role=models.UserRole.sales_associate, store_id=stores[1].id),
        ]
        db.add_all(users)
        db.flush()

        # Update store managers
        stores[0].manager_id = users[1].id
        stores[1].manager_id = users[1].id
        stores[2].manager_id = users[1].id

        # Products
        product_data = [
            ("SKU-00001", "Paracetamol 500mg", "Paracetamol", "Analgesics", "PharmaCorp", 2.50, False),
            ("SKU-00002", "Amoxicillin 250mg", "Amoxicillin", "Antibiotics", "MediLife", 8.00, True),
            ("SKU-00003", "Omeprazole 20mg", "Omeprazole", "Antacids", "HealthGen", 5.50, False),
            ("SKU-00004", "Vitamin D3 1000IU", "Cholecalciferol", "Vitamins", "VitaLabs", 12.00, False),
            ("SKU-00005", "Hydrocortisone Cream", "Hydrocortisone", "Dermatology", "BioPharm", 7.50, True),
            ("SKU-00006", "Atorvastatin 10mg", "Atorvastatin", "Cardiovascular", "PharmaCorp", 15.00, True),
            ("SKU-00007", "Salbutamol Inhaler", "Salbutamol", "Respiratory", "MediLife", 18.00, True),
            ("SKU-00008", "Metformin 500mg", "Metformin", "Diabetes", "HealthGen", 4.00, True),
            ("SKU-00009", "Loperamide 2mg", "Loperamide", "Gastrointestinal", "CureAll", 3.50, False),
            ("SKU-00010", "Ciprofloxacin Eye Drops", "Ciprofloxacin", "Ophthalmology", "BioPharm", 9.00, True),
        ]
        products = []
        for sku, name, generic, cat, mfr, price, rx in product_data:
            p = models.Product(sku=sku, name=name, generic_name=generic, category=cat,
                               manufacturer=mfr, unit_price=price, requires_prescription=rx,
                               description=f"{name} - {generic}")
            products.append(p)
        # Add more products to reach 50+
        categories = ["Analgesics", "Antibiotics", "Antacids", "Vitamins", "Dermatology",
                       "Cardiovascular", "Respiratory", "Diabetes", "Gastrointestinal", "Ophthalmology"]
        manufacturers = ["PharmaCorp", "MediLife", "HealthGen", "BioPharm", "CureAll", "VitaLabs"]
        for i in range(11, 56):
            p = models.Product(
                sku=f"SKU-{str(i).zfill(5)}", name=f"Medicine {i}",
                generic_name=f"Generic {i}", category=random.choice(categories),
                manufacturer=random.choice(manufacturers),
                unit_price=round(random.uniform(2, 50), 2),
                requires_prescription=random.random() > 0.6,
                description=f"Sample medicine product {i}",
            )
            products.append(p)
        db.add_all(products)
        db.flush()

        # Inventory items (each product in each store)
        for product in products:
            for store in stores:
                item = models.InventoryItem(
                    product_id=product.id, store_id=store.id,
                    batch_number=f"B{random.randint(1000,9999)}",
                    quantity=random.randint(0, 500),
                    reorder_level=random.randint(10, 50),
                    expiry_date=datetime.utcnow() + timedelta(days=random.randint(-30, 730)),
                    manufactured_date=datetime.utcnow() - timedelta(days=random.randint(30, 365)),
                    cost_price=float(product.unit_price) * 0.6,
                    selling_price=float(product.unit_price),
                )
                db.add(item)
        db.flush()

        # Sample sales (3 months)
        for day_offset in range(90):
            n_sales = random.randint(1, 8)
            for _ in range(n_sales):
                store = random.choice(stores)
                cashier = random.choice(users[2:])  # pharmacist or sales
                n_items = random.randint(1, 5)
                sale_products = random.sample(products[:20], min(n_items, 20))
                sale_items = []
                subtotal = 0
                for sp in sale_products:
                    qty = random.randint(1, 10)
                    line = float(sp.unit_price) * qty
                    subtotal += line
                    sale_items.append(models.SaleItem(
                        product_id=sp.id, product_name=sp.name, sku=sp.sku,
                        quantity=qty, unit_price=float(sp.unit_price), discount=0, total=line,
                    ))
                tax = round(subtotal * 0.18, 2)
                total = round(subtotal + tax, 2)
                sale = models.Sale(
                    invoice_number=f"INV-{day_offset:03d}-{random.randint(1000,9999)}",
                    store_id=store.id, cashier_id=cashier.id,
                    subtotal=subtotal, tax=tax, discount=0, total=total,
                    payment_method=random.choice(list(models.PaymentMethod)),
                    customer_name=f"Customer {random.randint(1,100)}",
                    created_at=datetime.utcnow() - timedelta(days=day_offset, hours=random.randint(8,20)),
                    items=sale_items,
                )
                db.add(sale)

        # Sample alerts
        for product in products[:10]:
            if random.random() > 0.5:
                db.add(models.Alert(
                    type=models.AlertType.low_stock, severity=models.AlertSeverity.high,
                    title=f"Low Stock: {product.name}", message=f"Stock is running low for {product.name}",
                    product_id=product.id, store_id=stores[0].id,
                ))
            if random.random() > 0.7:
                db.add(models.Alert(
                    type=models.AlertType.expiry, severity=models.AlertSeverity.medium,
                    title=f"Expiring Soon: {product.name}", message=f"{product.name} batch expiring soon",
                    product_id=product.id, store_id=stores[0].id,
                ))

        db.commit()
        print("Database seeded successfully with sample data!")
        print(f"  - {len(stores)} stores")
        print(f"  - {len(users)} users")
        print(f"  - {len(products)} products")
        print(f"  - Inventory items: {len(products) * len(stores)}")
        print("  - ~270 sales transactions (3 months)")
    except Exception as e:
        db.rollback()
        print(f"Seeding failed: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed()
