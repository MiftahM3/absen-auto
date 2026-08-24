const PrepareFormData = require("./prepare-form-data");
const Scrape = require("./scrape");
const Config = require("../../config");
const qs = require("querystring");
const { ErrorHelper } = require("../../helpers");

module.exports = async (ClientRequest) => {
  try {
    console.log("Memulai login CAS...");

    // 1. Ambil halaman login CAS
    const html = await Scrape(ClientRequest);

    if (!html) {
      throw new Error("Halaman login CAS tidak berhasil diambil");
    }

    // 2. Ambil hidden field CAS + username/password
    let data = await PrepareFormData(html);

    delete data.reset;

    data = qs.stringify(data);

    // 3. Kirim login ke CAS
    const options = {
      url: Config.url.URL_LOGIN,
      method: "POST",
      data,
      headers: Config.headers,
      withCredentials: true,
      maxRedirects: 10,
    };

    const response = await ClientRequest(options);

    console.log("Login CAS selesai");
    console.log("Status:", response.status);
    console.log(
      "Final URL:",
      response.request?.res?.responseUrl || "tidak diketahui",
    );

    // 4. Token sekarang diberikan Ethol melalui Set-Cookie
    //    pada redirect cas-callback.
    const cookies = await ClientRequest.defaults.jar.getCookies(
      Config.url.BASE_URL,
    );

    const tokenCookie = cookies.find(
      (cookie) => cookie.key === "token",
    );

    if (!tokenCookie || !tokenCookie.value) {
      console.log("Cookie token tidak ditemukan.");

      console.log(
        "Cookie yang tersedia:",
        cookies.map((cookie) => cookie.key),
      );

      return null;
    }

    const token = tokenCookie.value;

    console.log("Cookie token berhasil ditemukan.");

    // Jangan tampilkan token ke terminal.
    return token;
  } catch (error) {
    console.error("Login CAS gagal:");
    ErrorHelper(error);
    return null;
  }
};