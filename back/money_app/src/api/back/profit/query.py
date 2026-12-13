SQL_PROFIT = """
SELECT
    prof.id,
    prof.created,
    prof.title,
    prof.amount,
    src.title source
FROM
    content.profit prof
JOIN
    content.source src on src.id = prof.source_id
WHERE
    prof.user_id = %s
AND (
    %s = ''
    OR prof.title ILIKE %s ESCAPE '\\'
    OR src.title ILIKE %s ESCAPE '\\'
    OR prof.amount::text ILIKE %s ESCAPE '\\'
)
ORDER BY
    prof.created desc
OFFSET %s ROWS FETCH NEXT %s ROWS ONLY
"""
PROFIT_TOTAL = """
SELECT
    1 id,
    count(1) c
FROM
    content.profit prof
JOIN
    content.source src on src.id = prof.source_id
WHERE
    prof.user_id = %s
AND (
    %s = ''
    OR prof.title ILIKE %s ESCAPE '\\'
    OR src.title ILIKE %s ESCAPE '\\'
    OR prof.amount::text ILIKE %s ESCAPE '\\'
)
"""
