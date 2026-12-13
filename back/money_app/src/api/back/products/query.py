SQL_PRODUCTS = """
SELECT
    prod.id,
    prod.created,
    prod.title,
    cat.title catalog
FROM
    content.products prod
JOIN
    content.catalog cat on cat.id = prod.catalog_id
WHERE
    prod.user_id = %s
AND (
    %s = ''
    OR prod.title ILIKE %s ESCAPE '\\'
    OR cat.title ILIKE %s ESCAPE '\\'
)
ORDER BY
    prod.title
OFFSET %s ROWS FETCH NEXT %s ROWS ONLY
"""
PRODUCTS_TOTAL = """
SELECT
    1 id,
    count(1) c
FROM
    content.products prod
JOIN
    content.catalog cat on cat.id = prod.catalog_id
WHERE
    prod.user_id = %s
AND (
    %s = ''
    OR prod.title ILIKE %s ESCAPE '\\'
    OR cat.title ILIKE %s ESCAPE '\\'
)
"""
PRODUCTS_SORTED = """
SELECT
    prod.id,
    prod.title
FROM
    content.products prod
WHERE
    prod.user_id = %s 
AND
    prod.catalog_id = %s
ORDER BY
    prod.title
"""
