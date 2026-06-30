import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

export const compressFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await axios.post(`${API_BASE}/compress`, formData, {
    responseType: 'blob', // crucial for receiving files
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  
  // Extract custom headers
  const originalSize = parseInt(response.headers['x-original-size'], 10);
  const compressedSize = parseInt(response.headers['x-compressed-size'], 10);
  
  let filename = `${file.name}.huf`;
  const disposition = response.headers['content-disposition'];
  if (disposition && disposition.indexOf('attachment') !== -1) {
    const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
    const matches = filenameRegex.exec(disposition);
    if (matches != null && matches[1]) { 
      filename = matches[1].replace(/['"]/g, '');
    }
  }

  return { blob: response.data, originalSize, compressedSize, filename };
};

export const decompressFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await axios.post(`${API_BASE}/decompress`, formData, {
    responseType: 'blob',
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  
  const restoredSize = parseInt(response.headers['x-restored-size'], 10);
  
  let filename = file.name.replace('.huf', '');
  const disposition = response.headers['content-disposition'];
  if (disposition && disposition.indexOf('attachment') !== -1) {
    const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
    const matches = filenameRegex.exec(disposition);
    if (matches != null && matches[1]) { 
      filename = matches[1].replace(/['"]/g, '');
    }
  }

  return { blob: response.data, restoredSize, filename };
};
