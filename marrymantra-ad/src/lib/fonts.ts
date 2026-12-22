import '@fontsource-variable/playfair-display/index.css';
import '@fontsource-variable/playfair-display/wght-italic.css';
import '@fontsource-variable/figtree/index.css';
import '@fontsource-variable/inter/index.css';
import {continueRender, delayRender} from 'remotion';
import {F} from '../theme';

// The rupee sign lives in the latin-ext subset; ask for it explicitly or the
// first frames would render it in a fallback face.
if (typeof document !== 'undefined') {
  const handle = delayRender('fonts');
  const text = 'A₹8·';
  Promise.all(
    [
      `700 80px ${F.display}`,
      `italic 600 80px ${F.display}`,
      `700 40px ${F.body}`,
      `600 40px ${F.ui}`,
    ].map((f) => document.fonts.load(f, text)),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      throw e;
    });
}
