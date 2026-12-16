# Hotel Sun, Tarapith

Website and online room booking for Hotel Sun in Tarapith, Birbhum.

Next.js 16, TypeScript, Tailwind CSS 4, MongoDB (Mongoose), WebGL for the opening sky.

## Run it

Node 22.18 or newer. Create `.env` (never committed):

| Name | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string. Must be a replica set (Atlas is), because bookings use transactions |
| `MONGODB_DB` | Optional database name |
| `USE_MEMORY_DB` | `true` uses a temporary local database when `MONGODB_URI` is empty. Data is lost on restart |
| `AUTH_SECRET` | 32+ random characters, signs cookies |
| `ADMIN_PASSWORD` | 10+ characters, opens `/admin`. Changing it signs everyone out |
| `NEXT_PUBLIC_SITE_URL` | Public address of the site |
| `SITE_ENV` | `production` allows search engines, once `sample` is off (below) |

```
npm install
npm run dev      # http://localhost:3107
npm run check    # types, lint, tests
```

## Where things are

- `src/lib/site.ts`: phone, address, check-in times, booking limits, and the `sample` switch. While `sample` is `true`
  every page shows a "concept preview" strip and the site stays out of search engines.
- `src/lib/hotel_info.ts`: sample facilities, meals, answers and visit plan. Check every line with the hotel.
- `/admin/rooms`: room names, rates, counts, facilities. First run fills in sample rooms from `src/lib/seed.ts`.
- `src/lib/booking.ts`: availability, booking, cancelling. One transaction per booking, so a room cannot be sold twice.
- `src/components/sky/`: the opening scene. The sun's height is calculated for Tarapith (`src/lib/sky.ts`).

## Photo credits

Temple photos are from Wikimedia Commons under CC BY-SA 4.0, resized: by Pinakpani (`temple_day.jpg`, `temple_hall.jpg`)
and Souravs2504 (`temple_night.jpg`). Keep the credit shown under each photo.

Sample room and food photos in `public/photos/sample/` are CC0 (no credit required). They are not of this hotel:
replace them before launch.

- `double_1.jpg`: Pritam Sonone, https://wordpress.org/photos/photo/1276a00258/
- `double_2.jpg`: Umesh Gupta, https://wordpress.org/photos/photo/603624d41c/
- `ac_double_1.jpg`: Mayur, https://wordpress.org/photos/photo/36168414d8/
- `ac_double_2.jpg`: Shariful Islam, https://wordpress.org/photos/photo/65662a594d/
- `family_1.jpg`: Kurt Kaiser, https://commons.wikimedia.org/wiki/File:Bed_in_hotel_room_3.jpg
- `family_2.jpg`: Rubel Miah, https://wordpress.org/photos/photo/24689419ca/
- `group_1.jpg`: shirishpoudel07, https://wordpress.org/photos/photo/83468c16af/
- `group_2.jpg`: ankitasri, https://wordpress.org/photos/photo/16865c3bde/
- `bathroom_1.jpg`: gracen01, https://wordpress.org/photos/photo/15169720fb/
- `bathroom_2.jpg`: Michael Burridge, https://wordpress.org/photos/photo/251622a36c/
- `welcome.jpg`: Alina Kakshapati, https://wordpress.org/photos/photo/48068d22bb/
- `corridor.jpg`: Manjil Aryal, https://wordpress.org/photos/photo/635695b957/
- `meal.jpg`: Alina Kakshapati, https://wordpress.org/photos/photo/26968aea0e/
- `meal_2.jpg`: Pallabbanerjee89, https://commons.wikimedia.org/wiki/File:Traditional_Bengali_Thali_7.jpg
- `tea.jpg`: Pratik Jain, https://wordpress.org/photos/photo/919633190a/
