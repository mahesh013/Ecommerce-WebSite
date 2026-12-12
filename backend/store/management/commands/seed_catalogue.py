from django.core.management.base import BaseCommand
from store.models import Product

SAMPLES = [
    {
        'product_code': 'VY-YP-001', 'name': 'Mor Pankh Paithani', 'category': 'Peacock Motif',
        'price': 18900, 'stock': 4,
        'image_url': 'https://vidhatepaithani.com/cdn/shop/files/9F46A917-B4DC-4456-A7B6-0EFD0759FE59.jpg?v=1779891367&width=900',
        'badge': 'SIGNATURE DESIGN', 'description': 'A rich green drape with a peacock-inspired pallu and a luminous gold-toned border.',
        'color': 'Emerald Green', 'motif': 'Peacock', 'border': 'Chandrakor',
    },
    {
        'product_code': 'VY-YP-002', 'name': 'Padma Rani Paithani', 'category': 'Traditional Paithani',
        'price': 24500, 'stock': 3,
        'image_url': 'https://onlypaithani.com/cdn/shop/files/MPMYWAB0044_6db87474-917b-41c5-867a-e32a19825db3.jpg?v=1755407063&width=900',
        'badge': 'NEW ARRIVAL', 'description': 'A sunny yellow body paired with a contrasting rose-pink pallu and woven motifs.',
        'color': 'Yellow & Rose', 'motif': 'Floral', 'border': 'Contrast border',
    },
    {
        'product_code': 'VY-YP-003', 'name': 'Manchali Vanrani', 'category': 'Muniya Border',
        'price': 28900, 'stock': 2,
        'image_url': 'https://handloomtales.com/cdn/shop/files/ManchaliGreen-2.jpg?v=1724868825&width=900',
        'description': 'A deep green saree with a contrasting border and a detailed pallu.',
        'color': 'Deep Green', 'motif': 'Peacock & floral', 'border': 'Purple and gold-toned border',
    },
    {
        'product_code': 'VY-YP-004', 'name': 'Gulabi Mor Paithani', 'category': 'Wedding & Festive',
        'price': 32500, 'stock': 2,
        'image_url': 'https://onlypaithani.com/cdn/shop/files/MPMPKAB0060_74d3aeab-e1e8-4877-90e9-d7d85e191f52.jpg?v=1760079341&width=900',
        'badge': 'FESTIVE EDIT', 'description': 'A vivid pink and orange palette with an ornate peacock-inspired pallu.',
        'color': 'Pink & Orange', 'motif': 'Peacock & floral', 'border': 'Gold-toned border',
    },
]

class Command(BaseCommand):
    help = 'Add the VAYRA demo saree catalogue if the database is empty.'

    def handle(self, *args, **options):
        if Product.objects.exists():
            self.stdout.write('Catalogue already has products; no sample items were added.')
            return
        Product.objects.bulk_create([Product(**item) for item in SAMPLES])
        self.stdout.write(self.style.SUCCESS(f'Added {len(SAMPLES)} sample VAYRA sarees.'))
