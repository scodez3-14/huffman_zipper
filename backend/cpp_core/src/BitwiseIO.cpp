#include "BitwiseIO.h"

// ─── BitwiseWriter ───────────────────────────────────────────────

BitwiseWriter::BitwiseWriter(std::ofstream& out)
    : outStream(out), buffer(0), bitCount(0) {}

BitwiseWriter::~BitwiseWriter() {
    flush();
}

void BitwiseWriter::writeBit(bool bit) {
    buffer = (buffer << 1) | (bit ? 1 : 0);
    bitCount++;
    if (bitCount == 8) {
        outStream.put(static_cast<char>(buffer));
        buffer = 0;
        bitCount = 0;
    }
}

void BitwiseWriter::writeByte(uint8_t byte) {
    for (int i = 7; i >= 0; i--) {
        writeBit((byte >> i) & 1);
    }
}

void BitwiseWriter::flush() {
    if (bitCount > 0) {
        // Left-align remaining bits in the byte
        buffer <<= (8 - bitCount);
        outStream.put(static_cast<char>(buffer));
        buffer = 0;
        bitCount = 0;
    }
    outStream.flush();
}

// ─── BitwiseReader ───────────────────────────────────────────────

BitwiseReader::BitwiseReader(std::ifstream& in)
    : inStream(in), buffer(0), bitCount(0), isEof(false) {}

int BitwiseReader::readBit() {
    if (bitCount == 0) {
        char c;
        if (!inStream.get(c)) {
            isEof = true;
            return -1;
        }
        buffer = static_cast<uint8_t>(c);
        bitCount = 8;
    }
    bitCount--;
    return (buffer >> bitCount) & 1;
}

uint8_t BitwiseReader::readByte() {
    uint8_t byte = 0;
    for (int i = 0; i < 8; i++) {
        int bit = readBit();
        if (bit == -1) return 0;
        byte = (byte << 1) | bit;
    }
    return byte;
}

bool BitwiseReader::eof() const {
    return isEof;
}
