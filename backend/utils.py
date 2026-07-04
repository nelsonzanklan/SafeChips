import re

def slugify(value):
    value = value.strip().lower()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-") or "item"
def short_excerpt(text, size=140):
    text = (text or "").strip()
    if len(text) <= size:
        return text
    return text[: size - 1].rstrip() + "…"
