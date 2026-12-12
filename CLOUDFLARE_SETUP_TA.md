# Cloudflare அமைப்பு (தமிழில்)

இந்த branch-இல் உள்ள API, Cloudflare Pages Functions + Workers AI + D1 பயன்படுத்துகிறது.

## அமைப்பதற்கு முன்
- GitHub repository-ஐ Cloudflare Pages-உடன் இணைக்கவும்.
- Pages project-இல் Workers AI binding பெயரை `AI` என அமைக்கவும்.
- D1 database ஒன்றை உருவாக்கி, அதன் ID-ஐ `wrangler.toml`-இல் இடவும்.
- D1 binding பெயர் `DB` ஆக இருக்க வேண்டும்.
- `migrations/0001_daily_usage.sql` migration-ஐ இயக்கவும்.
- Turnstile widget உருவாக்கி, site key-ஐ frontend-இலும் secret key-ஐ `TURNSTILE_SECRET` environment secret-ஆகவும் அமைக்கவும்.

## வரம்பு
API-யில் D1 மூலம் எல்லா பார்வையாளர்களுக்கும் சேர்த்து UTC நாளொன்றுக்கு 100 படங்கள் என்ற server-side வரம்பு வைக்கப்பட்டுள்ளது. தோல்வியடைந்த முயற்சிகளும் பாதுகாப்புக்காக எண்ணப்படும்.

## செலவு மற்றும் வெளியீடு
Workers AI-க்கு கணக்கு/திட்டத்தைப் பொறுத்து கட்டணம் அல்லது பயன்பாட்டு வரம்புகள் இருக்கலாம். Billing-ஐ இயக்குவதற்கு முன் விலை மற்றும் இலவச ஒதுக்கீட்டை சரிபார்க்கவும். இந்த branch-ஐ deploy செய்வது மட்டும் billing அமைப்பை உறுதிப்படுத்தாது.
