SQL_CARDS = """
SELECT
    cards.id,
    cards.created,
    cards.title,
    cards.amount,
    cards.number,
    cards.checked
FROM
    content.cards cards
WHERE
    cards.user_id = %s
AND (
    %s = ''
    OR cards.title ILIKE %s ESCAPE '\\'
    OR cards.number ILIKE %s ESCAPE '\\'
    OR cards.amount::text ILIKE %s ESCAPE '\\'
)
ORDER BY
    cards.amount desc
OFFSET %s ROWS FETCH NEXT %s ROWS ONLY
"""
CARDS_TOTAL = """
SELECT
    1 id,
    count(1) c
FROM
    content.cards cards
WHERE
    cards.user_id = %s
AND (
    %s = ''
    OR cards.title ILIKE %s ESCAPE '\\'
    OR cards.number ILIKE %s ESCAPE '\\'
    OR cards.amount::text ILIKE %s ESCAPE '\\'
)
"""
