SQL_SHOP = """
SELECT
    shop.id,
    shop.created,
    shop.title,
    shop.address
FROM
    content.shop shop
WHERE
    shop.user_id = %s
AND (
    %s = ''
    OR shop.title ILIKE %s ESCAPE '\\'
    OR shop.address ILIKE %s ESCAPE '\\'
)
ORDER BY
    shop.created desc
OFFSET %s ROWS FETCH NEXT %s ROWS ONLY
"""
SHOP_TOTAL = """
SELECT
    1 id,
    count(1) c
FROM
    content.shop shop
WHERE
    shop.user_id = %s
AND (
    %s = ''
    OR shop.title ILIKE %s ESCAPE '\\'
    OR shop.address ILIKE %s ESCAPE '\\'
)
"""
SHOP_SORTED = """
SELECT
    shop.id,
    shop.created,
    shop.title,
    shop.address
FROM
    content.shop shop
WHERE
    shop.user_id = %s
ORDER BY
    shop.title
"""
