# My reading library

One page that lists all my HTML books and shows my reading progress.

## Add a new book
1. Open the `books` folder in this repository.
2. Press **Add file**, then **Upload files**.
3. Upload the book as an `.html` file. Use a simple name with hyphens, for example `meta-ads-guide.html`.
4. Press **Commit changes**. The book appears in the library after GitHub finishes updating.

To set a title, description or category (`topic`), add the book to `books.js`. The list of categories is in the same file.

## Change a book's category or status
Press **Edit** next to the book, choose, then press **Save**. Automatic status follows your reading progress.

Changes made with Edit are saved only in that browser. For a category everyone sees, set `topic` in `books.js`.

## Text settings
The **Aa Text settings** button changes the font, text size, spacing and thickness. The choice applies to the library and every book in that browser.

`fonts.js` holds the fonts and starting settings. `sw.js` adds the tools to each book you upload. To make a book include them even when someone opens its link first, put this line after `<head>`:

```html
<script src="../fonts.js"></script>
```

Fonts load from Google Fonts, so they need an internet connection. Without one, a similar font is used.

## Good to know
- Progress is saved in the browser you read in. Use Backup inside a book to move it.
- Everything in a public repository, and on this page, can be opened by anyone who has the link.
