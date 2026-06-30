#include <iostream>
#include <string>
#include "HuffmanCoder.h"

void printUsage(const std::string& programName) {
    std::cout << "Huffman File Compressor" << std::endl;
    std::cout << "Usage:" << std::endl;
    std::cout << "  " << programName << " -c <input_file> <output_file>   Compress" << std::endl;
    std::cout << "  " << programName << " -d <input_file> <output_file>   Decompress" << std::endl;
}

int main(int argc, char* argv[]) {
    if (argc != 4) {
        printUsage(argv[0]);
        return 1;
    }

    std::string mode = argv[1];
    std::string inputFile = argv[2];
    std::string outputFile = argv[3];

    HuffmanCoder coder;

    if (mode == "-c") {
        if (!coder.compress(inputFile, outputFile)) {
            std::cerr << "Compression failed." << std::endl;
            return 1;
        }
    } else if (mode == "-d") {
        if (!coder.decompress(inputFile, outputFile)) {
            std::cerr << "Decompression failed." << std::endl;
            return 1;
        }
    } else {
        std::cerr << "Unknown mode: " << mode << std::endl;
        printUsage(argv[0]);
        return 1;
    }

    return 0;
}
