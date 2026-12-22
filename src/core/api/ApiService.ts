import {Alert, Platform} from 'react-native';
import {fetch as SSLFetch} from 'react-native-ssl-pinning';
import {AppConstant} from '../constants/AppConstants';
import appPackage from '../../../package.json';

export class ApiService {
  private method: string = '';
  public apiEndpoint = AppConstant.apiEndpoint;
  // public apiEndpoint = AppConstant.TestApiEndpoint;

  constructor() {}
  private headers = {
    Accept: 'application/json',
    // Accept: "application/json, text/plain, */*",
    username: 'mescom',
    password: '	mescom@123',
    'Content-Type': 'application/json',
    'Client-Tag': 'nanna_mescom/' + Platform.OS + '/' + appPackage.version,
  };

  get(
    url: string,
    param?: any,
    headers?: any,
    fullURL?: boolean,
  ): Promise<Response> {
    this.method = 'GET';
    return this.requestApi(url, param, null, headers, fullURL);
  }

  post(
    url: string,
    body?: any,
    param?: any,
    headers?: any,
    fullURL?: boolean,
  ): Promise<Response> {
    this.method = 'POST';
    return this.requestApi(url, param, body, headers, fullURL);
  }

  update(
    url: string,
    body?: any,
    param?: any,
    headers?: any,
    fullURL?: boolean,
  ): Promise<Response> {
    this.method = 'UPDATE';
    return this.requestApi(url, param, body, headers, fullURL);
  }

  delete(
    url: string,
    body?: any,
    param?: any,
    headers?: any,
  ): Promise<Response> {
    this.method = 'DELETE';
    return this.requestApi(url, param, body, headers);
  }

  private composeURL(url: string, param: any, fullURL?: boolean): string {
    if (fullURL) {
      return url;
    }

    if (param) {
      url += '?' + this.getQueryString(param);
    }

    return this.apiEndpoint + 'API/' + url;
  }

  private composeHeaders(headers: any): any {
    return {...this.headers, ...headers};
  }

  private getQueryString(data: any) {
    var str = [];
    for (var p in data)
      if (data.hasOwnProperty(p)) {
        str.push(encodeURIComponent(p) + '=' + encodeURIComponent(data[p]));
      }
    return str.join('&');
  }

  private requestApi(
    url: string,
    param?: any,
    body?: any,
    headers?: any,
    fullURL?: boolean,
  ): Promise<Response> {
    const apiUrl = this.composeURL(url, param, fullURL);
    const apiBody = body ? JSON.stringify(body) : body;
    const apiHeader = headers ? this.composeHeaders(headers) : this.headers;
    console.log(
      'requestApi ' +
        new Date().toLocaleString() +
        ':' +
        this.method +
        ': URL: ' +
        apiUrl,
    );

    console.log('headers', apiHeader);

    if (this.method == 'POST') {
      const {photo, ...otherProp}: any = {apiBody};
      console.log('body', otherProp);
    }
    return fetch(apiUrl, {
      method: this.method,
      body: apiBody,
      headers: apiHeader,
    })
      .then(async response => {
        const text = await response.text();
        if (!response.ok) {
          console.log(
            `API HTTP Error (${response.status}) for ${this.method} ${apiUrl}:`,
            text ? text.substring(0, 300) : '(empty body)',
          );
        }
        return text ? JSON.parse(text) : null;
      })
      .then(
        res => {
          return res;
        },
        error => {
          console.log(
            `API Request Failed for ${this.method} ${apiUrl}:`,
            error?.message || error,
          );
          return null;
        },
      );
    // return SSLFetch(apiUrl, {
    //     method: this.method as any,
    //     pkPinning: true,
    //     sslPinning: {
    //         certs: ['sha256/wT4Yz2wdl7+3QwQGMNxXiyMKbaeHcA3cDsImcqfTNgg='],
    //     },
    //     body: apiBody,
    //     headers: apiHeader,
    // })
    //     .then((response) => response.json())
    //     .then(
    //         (res) => {
    //             // console.log(res);
    //             return res;
    //             // return res.text();
    //         },
    //         (reject) => {
    //             alert('Request Failed');
    //             // console.log(reject);
    //             return null;
    //         }
    //     ) as any;
  }

  fetchWithTimeout(url: string, options: any, timeout = 5000) {
    return Promise.race([
      fetch(url, options),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), timeout),
      ),
    ]);
  }
}
