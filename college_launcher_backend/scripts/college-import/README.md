# CollegeLauncher bulk import

Run this one-off command from the college_launcher_backend folder on a trusted machine using Node 22 or 24. The website needs no new route or startup hook. An operator with a database connection can add records directly. The email identifies the responsible administrator for the audit fields. It does not authenticate the operator.

## Setup

1. Install the backend dependencies with `npm install` in a local copy. For Excel and the tests, run `npm install --prefix scripts/college-import --no-save --package-lock=false exceljs@4.4.0`. JSON only needs the backend packages.
2. Keep input files outside the repository and public website directories. Use your own verified data. The examples below assume the file is one folder above the backend.
3. For database access use a private shell with MONGODB_URI already configured, or an untracked, access-restricted .env file in the backend folder. Hostinger web app environment variables do not automatically appear in a local terminal. Rotate any exposed password first. The database account needs read access to users and colleges plus insert access to colleges. The machine must have network access to the configured cluster. Never commit a URI or put it in a command argument.
4. Use the email of your active admin or super_admin account in place of admin@example.invalid. Check that the production database is backed up before publishing. Run one import at a time. The existing slug index allows duplicates during simultaneous writes.

## Run

Validate offline without credentials, then preview against existing data.

```sh
node scripts/college-import ../CollegeLauncher-Import.xlsx --offline
node scripts/college-import ../CollegeLauncher-Import.xlsx --admin admin@example.invalid
```

Review every PREVIEW and SKIP line. To add the new approved records, run the following command only after review.

```sh
node scripts/college-import ../CollegeLauncher-Import.xlsx --admin admin@example.invalid --publish
```

Save the SAVED IDs and slugs. Check each new listing using the website search and the public API at /api/public/colleges/slug/SLUG on the configured backend. The script checks the stored listing flags. It does not update a homepage carousel or send dashboard events. Refresh the dashboard to see new records.

## File format

Use up to 1,000 colleges and 10 MB per file. Use trusted plain values. Excel formulas are rejected. Keep row 1 for exact case-sensitive headers.

- Colleges sheet requires name, city and state. A blank slug generates a lowercase name-city slug. Supply an explicit unique slug when adding courses. Use full HTTP or HTTPS links for website, logo, bannerImage and brochureUrl. Images must already be hosted.
- Courses sheet uses collegeSlug and name. Match collegeSlug exactly to the college slug in this workbook. Add one row per course. Optional fields include fees in rupees, duration, eligibility, seats and mode (full_time, part_time, distance or online).
- Separate string lists with | in Excel. Use JSON arrays for advanced fields such as gallery, faqs, rankings and placementStats. See src/database/models/College.js for the field names. Leave unknown values blank and review schema defaults, including India, coed and hostelAvailable false.
- Alternatively supply a UTF-8 .json file containing an array. Replace all illustrative data before use.

```json
[
  {
    "name": "Example College",
    "slug": "example-college-dehradun",
    "location": {"city": "Dehradun", "state": "Uttarakhand"},
    "type": "private",
    "facilities": ["Library", "Sports"],
    "courses": [{"name": "BCA", "mode": "full_time", "fees": 50000}]
  }
]
```

The importer validates the batch before saving. It skips a matching slug or matching name, city and state, including soft-deleted records. The first match wins. It never updates existing courses or deletes data. New colleges have approved status and isDeleted false. Verification remains false until separately verified. Writes are sequential, so an interruption can leave partial results. Recheck the saved IDs, preview again and retry only the missing records. Correct mistakes through existing authorized admin controls.

Run local tests with `node --test scripts/college-import/import.test.js`.
