/** File.text() and File.arrayBuffer() only exist from Safari 14. */
export function readFile(file, as = 'Text') {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader[`readAs${as}`](file);
  });
}
