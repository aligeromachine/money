SQL_BUY = """
SELECT
    buy.id,
    buy.created,
    buy.title,
    buy.amount,
    shop.title shop,
    cat.title cat,
    prod.title prod
FROM
    content.buy buy
JOIN
    content.shop shop on buy.shop_id = shop.id
JOIN
    content.products prod on buy.products_id = prod.id
JOIN
    content.catalog cat on prod.catalog_id = cat.id
WHERE
    buy.user_id = %s
AND (
    %s = ''
    OR buy.title ILIKE %s ESCAPE '\\'
    OR shop.title ILIKE %s ESCAPE '\\'
    OR prod.title ILIKE %s ESCAPE '\\'
    OR cat.title ILIKE %s ESCAPE '\\'
    OR buy.amount::text ILIKE %s ESCAPE '\\'
)
ORDER BY
    buy.created desc
OFFSET %s ROWS FETCH NEXT %s ROWS ONLY
"""
BUY_TOTAL = """
SELECT
    1 id,
    count(1) c
FROM
    content.buy buy
JOIN
    content.shop shop on buy.shop_id = shop.id
JOIN
    content.products prod on buy.products_id = prod.id
JOIN
    content.catalog cat on prod.catalog_id = cat.id
WHERE
    buy.user_id = %s
AND (
    %s = ''
    OR buy.title ILIKE %s ESCAPE '\\'
    OR shop.title ILIKE %s ESCAPE '\\'
    OR prod.title ILIKE %s ESCAPE '\\'
    OR cat.title ILIKE %s ESCAPE '\\'
    OR buy.amount::text ILIKE %s ESCAPE '\\'
)
"""
BUY_ROW = """
SELECT
    buy.id,
    buy.created,
    buy.title,
    buy.amount,
    shop.id shop,
    cat.id cat,
    prod.id prod
FROM
    content.buy buy
JOIN
    content.shop shop on buy.shop_id = shop.id
JOIN
    content.products prod on buy.products_id = prod.id
JOIN
    content.catalog cat on prod.catalog_id = cat.id
WHERE
    buy.id = %s
"""
