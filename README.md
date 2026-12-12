# VAYRA shop

The project contains a React storefront and a Django API. Customer profiles, the store catalogue, collections and offers are supported. The cart is only a saved selection; ordering and payment are not enabled.

## Start the backend

From PowerShell at the project root:

```powershell
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
cd backend
python manage.py migrate
python manage.py seed_catalogue
python manage.py createsuperuser
python manage.py runserver 127.0.0.1:8000
```

`createsuperuser` prompts for the admin username and password in the terminal. Use those details at `/admin` in the VAYRA website. Store management checks the Django staff role on every write request. There is no public admin link and customer registration cannot grant staff access.

The local development database defaults to SQLite. To use PostgreSQL, set `DATABASE_URL` before starting Django, for example:

```powershell
$env:DATABASE_URL = "postgresql://vayra_user:your_password@127.0.0.1:5432/vayra"
```

Create that PostgreSQL database and user first. Django will apply the schema when you run `python manage.py migrate`.

## Start the frontend

In a second PowerShell window from the project root:

```powershell
cd frontend
npm install
npm run dev
```

Vite proxies `/api` requests to `127.0.0.1:8000` while developing.

## Store management

Visit `/admin` and sign in with the Django staff account. The dashboard can add, edit and remove products, create and edit collections, connect products to collections, and publish, edit, pause or remove storefront offers. Customers can create and update their own profiles at `/account`.
