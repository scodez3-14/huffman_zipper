CXX = g++
CXXFLAGS = -std=c++17 -O2 -Wall -Wextra
SRC_DIR = src
SOURCES = $(SRC_DIR)/main.cpp $(SRC_DIR)/HuffmanCoder.cpp $(SRC_DIR)/BitwiseIO.cpp
TARGET = huffman

.PHONY: all clean

all: $(TARGET)

$(TARGET): $(SOURCES)
	$(CXX) $(CXXFLAGS) -o $@ $^

clean:
	rm -f $(TARGET)
