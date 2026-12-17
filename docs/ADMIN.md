# Staff guide

Go to /admin with a provisioned email and password. Sessions expire after eight hours. Sign out on shared devices.

## Enquiries

Both roles can search by company, reference or product and filter by status. Open a record to see the requested products, units, finish, sample flags, packing brief and contact details. Enter a staff name or email for assignment, choose the status and save internal notes. Assignment is a recorded responsibility and does not send a message. Export CSV downloads the current filtered set including personal data. Store exports privately.

Retry pending email attempts the unsent customer and sales notifications. Check that the pending count clears. When email is unconfigured the enquiry is still recorded. Verify the customer's address and the sales inbox before retrying in a live environment.

## Catalogue

Only an administrator can manage content. Select products, then choose a record or Create new. The ID is the permanent URL segment and must contain lowercase letters, numbers or hyphens. Enter the exact category name, original description, source and verification status. Keep published off until checked. Featured items appear in the homepage carousel.

Enter the list fields as JSON, for example `["Natural","White"]` for variants or `["Takeaway"]` for applications. Accessories use product IDs. For specifications use a JSON object such as `{"Material":"Sugarcane bagasse"}`. Keep numbers and units together as strings. Add Weight, Dimensions, Capacity, Shape, Compartments, Minimum order, Customisation and other fields only after confirmation. An empty field should be removed from the object. Changes to a category name cascade to its products. Reassign products before deleting a category. Deleting a product removes live links and keeps the historical enquiry line name.

Uploads support public JPEG, PNG, WebP, embedded GLB 2 and static PDFs under 4 MB. Copy the returned path into the relevant field. Images use an array of paths. Put the primary image first. Model, document and catalogue each take a single path. Empty document and catalogue fields select the generated PDFs. Only upload approved, rights-cleared material. Uploaded URLs are public. Do not upload identity documents, private contracts or internal reports. File checks are basic and do not replace a malware scanner. Deleting a reference does not delete the stored asset.

## Company and pages

Settings controls the brand, mark, colour, heading style, hero, company text, catalogue override and contact channels. Use digits including country code for WhatsApp. Use an object with network names and HTTPS URLs for social. The SEO field maps a route to a title and description, for example `{"/about":{"title":"About Potter Overseas","description":"Our approach to sourcing food packaging."}}`. Refresh the storefront after edits.

Use market to change the country, region and marker coordinates. Leave confirmed off unless records substantiate an export market. Certificate entries require a public PDF, title and expiry date. Expired entries disappear automatically. Verify ownership and applicability before publishing. Use article for resource pages with a title, cover image and body paragraphs separated by an empty line. Edit questions and answers under faq. Public changes are immediate on the next server request. Use a private browser window to check them.
