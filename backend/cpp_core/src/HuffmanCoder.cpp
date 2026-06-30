#include "HuffmanCoder.h"
#include "BitwiseIO.h"
#include <fstream>
#include <sstream>
#include <iostream>
#include <functional>
#include <algorithm>

// ─── Node ────────────────────────────────────────────────────────

Node::Node(char data, int freq, long long id)
    : data(data), freq(freq), id(id), left(nullptr), right(nullptr) {}

bool NodeCompare::operator()(Node* a, Node* b) {
    if (a->freq != b->freq) {
        return a->freq > b->freq; // min-heap: smallest frequency has highest priority
    }
    return a->id > b->id; // tie-breaker: smaller id has higher priority
}

// ─── HuffmanCoder ────────────────────────────────────────────────

HuffmanCoder::HuffmanCoder() {}

HuffmanCoder::~HuffmanCoder() {}

// Build a frequency map from the input text
std::unordered_map<char, int> HuffmanCoder::buildFrequencyTable(const std::string& text) {
    std::unordered_map<char, int> freqMap;
    for (char c : text) {
        freqMap[c]++;
    }
    return freqMap;
}

// Build the Huffman tree using a min-heap priority queue
Node* HuffmanCoder::buildHuffmanTree(const std::unordered_map<char, int>& freqMap) {
    std::priority_queue<Node*, std::vector<Node*>, NodeCompare> minHeap;
    long long idCounter = 0;

    // Sort by character deterministically
    std::vector<std::pair<char, int>> pairs(freqMap.begin(), freqMap.end());
    std::sort(pairs.begin(), pairs.end(), [](const auto& a, const auto& b) {
        return static_cast<unsigned char>(a.first) < static_cast<unsigned char>(b.first);
    });

    for (const auto& pair : pairs) {
        minHeap.push(new Node(pair.first, pair.second, idCounter++));
    }

    // Edge case: single unique character
    if (minHeap.size() == 1) {
        Node* only = minHeap.top();
        minHeap.pop();
        Node* root = new Node('\0', only->freq, idCounter++);
        root->left = only;
        return root;
    }

    while (minHeap.size() > 1) {
        Node* left = minHeap.top(); minHeap.pop();
        Node* right = minHeap.top(); minHeap.pop();

        Node* parent = new Node('\0', left->freq + right->freq, idCounter++);
        parent->left = left;
        parent->right = right;
        minHeap.push(parent);
    }

    return minHeap.empty() ? nullptr : minHeap.top();
}

// Recursive DFS to generate binary codes for each character
void HuffmanCoder::generateCodes(Node* root, const std::string& currentCode,
                                  std::unordered_map<char, std::string>& codes) {
    if (!root) return;

    // Leaf node — assign code
    if (!root->left && !root->right) {
        codes[root->data] = currentCode.empty() ? "0" : currentCode;
        return;
    }

    generateCodes(root->left, currentCode + "0", codes);
    generateCodes(root->right, currentCode + "1", codes);
}

void HuffmanCoder::deleteTree(Node* root) {
    if (!root) return;
    deleteTree(root->left);
    deleteTree(root->right);
    delete root;
}

// ─── Compression ─────────────────────────────────────────────────
//
// Compressed file format:
//   [4 bytes] number of unique characters (uint32_t)
//   For each unique character:
//     [1 byte]  the character
//     [4 bytes] its frequency (uint32_t)
//   [8 bytes] total number of encoded bits (uint64_t)
//   [N bytes] the encoded bitstream (packed)
//

bool HuffmanCoder::compress(const std::string& inputFile, const std::string& outputFile) {
    // 1. Read entire input file
    std::ifstream inFile(inputFile, std::ios::binary);
    if (!inFile.is_open()) {
        std::cerr << "Error: Cannot open input file: " << inputFile << std::endl;
        return false;
    }

    std::stringstream ss;
    ss << inFile.rdbuf();
    std::string text = ss.str();
    inFile.close();

    if (text.empty()) {
        std::cerr << "Error: Input file is empty." << std::endl;
        return false;
    }

    // 2. Build frequency table
    auto freqMap = buildFrequencyTable(text);

    // 3. Build Huffman tree
    Node* root = buildHuffmanTree(freqMap);

    // 4. Generate codes
    std::unordered_map<char, std::string> codes;
    generateCodes(root, "", codes);

    // 5. Calculate total bits
    uint64_t totalBits = 0;
    for (char c : text) {
        totalBits += codes[c].size();
    }

    // 6. Write compressed file
    std::ofstream outFile(outputFile, std::ios::binary);
    if (!outFile.is_open()) {
        std::cerr << "Error: Cannot open output file: " << outputFile << std::endl;
        deleteTree(root);
        return false;
    }

    // Write header: frequency table
    uint32_t uniqueChars = static_cast<uint32_t>(freqMap.size());
    outFile.write(reinterpret_cast<const char*>(&uniqueChars), sizeof(uniqueChars));

    for (auto& pair : freqMap) {
        char ch = pair.first;
        uint32_t freq = static_cast<uint32_t>(pair.second);
        outFile.write(&ch, 1);
        outFile.write(reinterpret_cast<const char*>(&freq), sizeof(freq));
    }

    // Write total bit count
    outFile.write(reinterpret_cast<const char*>(&totalBits), sizeof(totalBits));

    // Write encoded bitstream
    {
        BitwiseWriter writer(outFile);
        for (char c : text) {
            const std::string& code = codes[c];
            for (char bit : code) {
                writer.writeBit(bit == '1');
            }
        }
        // writer.flush() is called by destructor
    }

    outFile.close();
    deleteTree(root);

    std::cout << "Compressed successfully." << std::endl;
    std::cout << "  Original size:   " << text.size() << " bytes" << std::endl;
    std::cout << "  Unique chars:    " << uniqueChars << std::endl;

    return true;
}

// ─── Decompression ───────────────────────────────────────────────

bool HuffmanCoder::decompress(const std::string& compressedFile, const std::string& outputFile) {
    // 1. Open compressed file
    std::ifstream inFile(compressedFile, std::ios::binary);
    if (!inFile.is_open()) {
        std::cerr << "Error: Cannot open compressed file: " << compressedFile << std::endl;
        return false;
    }

    // 2. Read frequency table from header
    uint32_t uniqueChars;
    inFile.read(reinterpret_cast<char*>(&uniqueChars), sizeof(uniqueChars));

    std::unordered_map<char, int> freqMap;
    for (uint32_t i = 0; i < uniqueChars; i++) {
        char ch;
        uint32_t freq;
        inFile.read(&ch, 1);
        inFile.read(reinterpret_cast<char*>(&freq), sizeof(freq));
        freqMap[ch] = static_cast<int>(freq);
    }

    // 3. Read total bit count
    uint64_t totalBits;
    inFile.read(reinterpret_cast<char*>(&totalBits), sizeof(totalBits));

    // 4. Rebuild Huffman tree
    Node* root = buildHuffmanTree(freqMap);

    // 5. Decode bitstream
    std::ofstream outFile(outputFile, std::ios::binary);
    if (!outFile.is_open()) {
        std::cerr << "Error: Cannot open output file: " << outputFile << std::endl;
        deleteTree(root);
        return false;
    }

    BitwiseReader reader(inFile);
    Node* current = root;
    uint64_t bitsRead = 0;

    while (bitsRead < totalBits) {
        int bit = reader.readBit();
        if (bit == -1) break;
        bitsRead++;

        current = (bit == 0) ? current->left : current->right;

        // Reached a leaf — output the character
        if (!current->left && !current->right) {
            outFile.put(current->data);
            current = root;
        }
    }

    outFile.close();
    inFile.close();
    deleteTree(root);

    std::cout << "Decompressed successfully." << std::endl;
    return true;
}
