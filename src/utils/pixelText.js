export const PIXEL_FONT = {
  "A": ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  "B": ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  "C": ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  "E": ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  "F": ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  "G": ["01111", "10000", "10000", "10111", "10001", "10001", "01111"],
  "H": ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  "I": ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  "K": ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  "L": ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  "M": ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  "N": ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  "O": ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  "P": ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  "R": ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  "S": ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  "T": ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  "U": ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  "V": ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  "Y": ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "10000", "11110", "00001", "00001", "11110"],
  "6": ["01110", "10000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00001", "01110"],
  ".": ["0", "0", "0", "0", "0", "11", "11"],
  "!": ["1", "1", "1", "1", "1", "0", "1"],
  " ": ["000", "000", "000", "000", "000", "000", "000"],
};

function glyphWidth(glyph) {
  return glyph?.[0]?.length ?? 0;
}

export function measurePixelText(text, scale = 1, letterSpacing = 1) {
  const chars = String(text).toUpperCase().split("");
  let width = 0;
  chars.forEach((char, index) => {
    const glyph = PIXEL_FONT[char] ?? PIXEL_FONT[" "];
    width += glyphWidth(glyph) * scale;
    if (index < chars.length - 1) {
      width += letterSpacing * scale;
    }
  });
  return {
    width,
    height: 7 * scale,
  };
}

function drawGlyph(graphics, glyph, x, y, scale, color) {
  graphics.fillStyle(color, 1);
  glyph.forEach((row, rowIndex) => {
    for (let col = 0; col < row.length; col += 1) {
      if (row[col] === "1") {
        graphics.fillRect(x + col * scale, y + rowIndex * scale, scale, scale);
      }
    }
  });
}

export function drawPixelText(graphics, text, x, y, scale, color, options = {}) {
  const { shadowColor = null, align = "left", letterSpacing = 1 } = options;
  const content = String(text).toUpperCase();
  const { width } = measurePixelText(content, scale, letterSpacing);
  let cursorX = x;

  if (align === "center") {
    cursorX -= width * 0.5;
  } else if (align === "right") {
    cursorX -= width;
  }

  for (const char of content) {
    const glyph = PIXEL_FONT[char] ?? PIXEL_FONT[" "];
    if (shadowColor !== null) {
      drawGlyph(graphics, glyph, cursorX + scale, y + scale, scale, shadowColor);
    }
    drawGlyph(graphics, glyph, cursorX, y, scale, color);
    cursorX += glyphWidth(glyph) * scale + letterSpacing * scale;
  }
}

export function createPixelText(scene, x, y, text, options = {}) {
  const config = {
    scale: options.scale ?? 4,
    color: options.color ?? 0x2e2218,
    shadowColor: options.shadowColor ?? null,
    align: options.align ?? "center",
    letterSpacing: options.letterSpacing ?? 1,
  };

  const container = scene.add.container(x, y);
  const api = {
    container,
    setVisible(value) {
      container.setVisible(value);
      return api;
    },
    setPosition(nextX, nextY) {
      container.setPosition(nextX, nextY);
      return api;
    },
    setText(nextText) {
      container.removeAll(true);
      const content = String(nextText).toUpperCase();
      const { width, height } = measurePixelText(content, config.scale, config.letterSpacing);
      let cursorX = 0;
      if (config.align === "center") {
        cursorX = -width * 0.5;
      } else if (config.align === "right") {
        cursorX = -width;
      }
      const cursorY = -height * 0.5;

      for (const char of content) {
        const glyph = PIXEL_FONT[char] ?? PIXEL_FONT[" "];
        if (config.shadowColor !== null) {
          glyph.forEach((row, rowIndex) => {
            for (let col = 0; col < row.length; col += 1) {
              if (row[col] === "1") {
                const shadowPixel = scene.add.rectangle(
                  cursorX + col * config.scale + config.scale * 0.5 + config.scale,
                  cursorY + rowIndex * config.scale + config.scale * 0.5 + config.scale,
                  config.scale,
                  config.scale,
                  config.shadowColor,
                  1
                );
                container.add(shadowPixel);
              }
            }
          });
        }

        glyph.forEach((row, rowIndex) => {
          for (let col = 0; col < row.length; col += 1) {
            if (row[col] === "1") {
              const pixel = scene.add.rectangle(
                cursorX + col * config.scale + config.scale * 0.5,
                cursorY + rowIndex * config.scale + config.scale * 0.5,
                config.scale,
                config.scale,
                config.color,
                1
              );
              container.add(pixel);
            }
          }
        });

        cursorX += glyphWidth(glyph) * config.scale + config.letterSpacing * config.scale;
      }

      return api;
    },
  };

  return api.setText(text);
}
