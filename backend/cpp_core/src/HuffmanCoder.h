#ifndef HUFFMAN_CODER_H
#define HUFFMAN_CODER_H

#include <string>
#include <unordered_map>
#include <queue>
#include <vector>

// ─── Node Structure ──────────────────────────────────────────────

struct Node {
    char data;
    int freq;
    long long id;
    Node* left;
    Node* right;

    Node(char data, int freq, long long id = 0);
};

// Comparator for the min-heap priority queue
struct NodeCompare {
    bool operator()(Node* a, Node* b);
};

// ─── HuffmanCoder Class ──────────────────────────────────────────

class HuffmanCoder {
public:
    HuffmanCoder();
    ~HuffmanCoder();

    // Main operations
    bool compress(const std::string& inputFile, const std::string& outputFile);
    bool decompress(const std::string& compressedFile, const std::string& outputFile);

private:
    // Internal helpers
    std::unordered_map<char, int> buildFrequencyTable(const std::string& text);
    Node* buildHuffmanTree(const std::unordered_map<char, int>& freqMap);
    void generateCodes(Node* root, const std::string& currentCode,
                       std::unordered_map<char, std::string>& codes);
    void deleteTree(Node* root);
};

#endif // HUFFMAN_CODER_H
