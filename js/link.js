// Links in our emails open the home page with a note after the #. They belong on email.html.
if (/[#&](access_token|error_description|message)=/.test(location.hash)) {
  location.replace(new URL('../email.html', document.currentScript.src).href + location.hash);
}
