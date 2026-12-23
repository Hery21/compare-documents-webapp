/** fetch() only exists from Safari 10.1. Rejects when there is no answer at all. */
export function request({ method, url, headers, body, responseType }) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url);
    xhr.responseType = responseType;
    xhr.timeout = 60_000;
    for (const [name, value] of Object.entries(headers)) xhr.setRequestHeader(name, value);
    xhr.onload = () => resolve({ status: xhr.status, body: xhr.response });
    xhr.onerror = reject;
    xhr.ontimeout = reject;
    xhr.send(body);
  });
}
