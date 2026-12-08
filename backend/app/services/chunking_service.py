
import re


def split_text(
    text: str,
    chunk_size: int = 1000,
    overlap: int = 200
):
    if chunk_size <= 0:
        raise ValueError("chunk_size must be greater than zero")

    if overlap < 0 or overlap >= chunk_size:
        raise ValueError("overlap must be between 0 and chunk_size")

    def split_long_text(paragraph):
        words = paragraph.split()
        parts = []
        current = ""

        for word in words:
            candidate = f"{current} {word}".strip()

            if len(candidate) <= chunk_size:
                current = candidate
            else:
                if current:
                    parts.append(current)

                if len(word) > chunk_size:
                    raise ValueError(
                        "A single word exceeds chunk_size."
                    )

                current = word

        if current:
            parts.append(current)

        return parts

    # 1. Metni paragraflara ayır
    paragraphs = re.split(r"\n\s*\n", text)

    units = []

    # 2. Paragrafları ve uzun cümleleri işle
    for paragraph in paragraphs:
        paragraph = paragraph.strip()

        if not paragraph:
            continue

        if len(paragraph) <= chunk_size:
            units.append(paragraph)
            continue

        sentences = re.split(r"(?<=[.!?])\s+", paragraph)

        for sentence in sentences:
            sentence = sentence.strip()

            if not sentence:
                continue

            if len(sentence) <= chunk_size:
                units.append(sentence)
            else:
                units.extend(split_long_text(sentence))

    # 3. Parçaları birleştir ve overlap uygula
    chunks = []
    current_chunk = ""

    for unit in units:

        separator = "\n\n" if current_chunk else ""
        candidate = current_chunk + separator + unit

        if len(candidate) <= chunk_size:
            current_chunk = candidate
            continue

        if current_chunk:
            chunks.append(current_chunk)

        current_chunk = ""

        # 4. Önceki parçanın sonundan overlap al
        if overlap > 0 and chunks:
            previous_chunk = chunks[-1]
            overlap_text = previous_chunk[-overlap:]

            if " " in overlap_text:
                overlap_text = overlap_text.split(" ", 1)[1]

            candidate = overlap_text + "\n\n" + unit

            # Overlap yeni parçaya sığarsa kullan
            if len(candidate) <= chunk_size:
                current_chunk = candidate
            else:
                current_chunk = unit

        else:
            current_chunk = unit

    # 5. Son parçayı ekle
    if current_chunk:
        chunks.append(current_chunk)

    # 6. Uzunluk kontrolü
    for chunk in chunks:
        if len(chunk) > chunk_size:
            raise ValueError("Chunk size limit exceeded.")

    return chunks
