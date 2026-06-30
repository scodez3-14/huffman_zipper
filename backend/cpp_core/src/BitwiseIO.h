#ifndef BITWISE_IO_H
#define BITWISE_IO_H

#include <fstream>
#include <cstdint>

class BitwiseWriter {
public:
    explicit BitwiseWriter(std::ofstream& out);
    ~BitwiseWriter();

    void writeBit(bool bit);
    void writeByte(uint8_t byte);
    void flush();

private:
    std::ofstream& outStream;
    uint8_t buffer;
    int bitCount;
};

class BitwiseReader {
public:
    explicit BitwiseReader(std::ifstream& in);

    int readBit();
    uint8_t readByte();
    bool eof() const;

private:
    std::ifstream& inStream;
    uint8_t buffer;
    int bitCount;
    bool isEof;
};

#endif // BITWISE_IO_H
