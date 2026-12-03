import { createWidget, widget, align, prop } from '@zos/ui'
import { Time, Battery, Step, HeartRate } from '@zos/sensor'
import {
  TIME_WIDTHS,
  TIME_SPACING,
  TIME_PAIR_GAP,
  TIME_H,
  TIME_REFLECT_H,
  DATE_WIDTHS,
  DATE_SPACING,
  DATE_PAIR_GAP,
  DATE_H,
} from './metrics'

const SCREEN = 480
const TIME_Y = SCREEN / 2 - TIME_H / 2 - 12
const REFLECT_Y = TIME_Y + TIME_H + 10
const DATE_Y = 76

const TIME = { dir: 'time', widths: TIME_WIDTHS, spacing: TIME_SPACING, gap: TIME_PAIR_GAP, variants: ['h', 'h', 'm', 'm'] }
const DATE = { dir: 'date', widths: DATE_WIDTHS, spacing: DATE_SPACING, gap: DATE_PAIR_GAP, variants: ['d', 'd', 'm', 'm'] }

const VALUE_COLOR = 0xd0d0d0
const LABEL_COLOR = 0x5a5a5a
// Heart rate and steps sit side by side at the bottom, centered as a pair.
const STAT_W = 110
const STAT_GAP = 20
const STAT_X = (SCREEN - STAT_W * 2 - STAT_GAP) / 2
const STAT_Y = 340

// Battery arc hugs the right edge, a 60° arc centered on 3 o'clock.
// ARC angles: 0 is 3 o'clock, positive is clockwise.
const BAT_INSET = 10
const BAT_LINE = 5
const BAT_TOP = -30
const BAT_BOTTOM = 30
const BAT_TRACK_COLOR = 0x262626
const BAT_COLOR = 0xd0d0d0
const BAT_LOW_COLOR = 0xff5a4f
const BAT_LOW = 20

function text(x, y, w, h, size, color) {
  return createWidget(widget.TEXT, {
    x,
    y,
    w,
    h,
    text: '',
    text_size: size,
    color,
    align_h: align.CENTER_H,
    align_v: align.CENTER_V,
  })
}

function stat(x, y, w, label) {
  const value = text(x, y, w, 36, 28, VALUE_COLOR)
  text(x, y + 34, w, 22, 16, LABEL_COLOR).setProperty(prop.TEXT, label)
  return value
}

function arc(start, end, color) {
  return createWidget(widget.ARC, {
    x: BAT_INSET,
    y: BAT_INSET,
    w: SCREEN - BAT_INSET * 2,
    h: SCREEN - BAT_INSET * 2,
    start_angle: start,
    end_angle: end,
    color,
    line_width: BAT_LINE,
  })
}

// A centered row of four digit images. Digits have their own widths, so the row
// is re-laid out on every change.
function digitRow(set, y, h, prefix = '') {
  const imgs = set.variants.map((v) =>
    createWidget(widget.IMG, { x: 0, y, src: `${set.dir}/${prefix}${v}0.png` }),
  )
  return (a, b) => {
    const chars = [Math.floor(a / 10), a % 10, Math.floor(b / 10), b % 10]
    const total = chars.reduce((sum, d) => sum + set.widths[d], 0) + set.spacing * 3 + set.gap
    let x = (SCREEN - total) / 2
    chars.forEach((d, i) => {
      const w = set.widths[d]
      imgs[i].setProperty(prop.MORE, { x, y, w, h, src: `${set.dir}/${prefix}${set.variants[i]}${d}.png` })
      x += w + set.spacing + (i === 1 ? set.gap : 0)
    })
  }
}

WatchFace({
  build() {
    const time = new Time()
    const battery = new Battery()
    const step = new Step()
    const heart = new HeartRate()

    const date = digitRow(DATE, DATE_Y, DATE_H)
    const digits = digitRow(TIME, TIME_Y, TIME_H)
    const reflection = digitRow(TIME, REFLECT_Y, TIME_REFLECT_H, 'r')
    const hr = stat(STAT_X, STAT_Y, STAT_W, 'BPM')
    arc(BAT_TOP, BAT_BOTTOM, BAT_TRACK_COLOR)
    const bat = arc(BAT_BOTTOM - 1, BAT_BOTTOM, BAT_COLOR)
    const steps = stat(STAT_X + STAT_W + STAT_GAP, STAT_Y, STAT_W, 'STEPS')

    const updateTime = () => {
      // getFormatHour respects the 12/24h setting but needs API 2.1.
      const h = time.getFormatHour ? time.getFormatHour() : time.getHours()
      const m = time.getMinutes()
      digits(h, m)
      reflection(h, m)
    }
    const updateDate = () => date(time.getDate(), time.getMonth())
    const updateHr = () => {
      const v = heart.getLast()
      hr.setProperty(prop.TEXT, v > 0 ? String(v) : '--')
    }
    const updateBat = () => {
      const pct = Math.max(1, Math.min(100, battery.getCurrent()))
      // MORE resets geometry it isn't given, so pass the full box.
      bat.setProperty(prop.MORE, {
        x: BAT_INSET,
        y: BAT_INSET,
        w: SCREEN - BAT_INSET * 2,
        h: SCREEN - BAT_INSET * 2,
        start_angle: BAT_BOTTOM - ((BAT_BOTTOM - BAT_TOP) * pct) / 100,
        end_angle: BAT_BOTTOM,
        color: pct <= BAT_LOW ? BAT_LOW_COLOR : BAT_COLOR,
      })
    }
    const updateSteps = () => steps.setProperty(prop.TEXT, String(step.getCurrent()))

    const updateAll = () => {
      updateTime()
      updateDate()
      updateHr()
      updateBat()
      updateSteps()
    }

    updateAll()
    if (time.onPerMinute) {
      time.onPerMinute(updateTime)
      time.onPerDay(updateDate)
    } else {
      setInterval(updateAll, 10000)
    }
    heart.onLastChange(updateHr)
    battery.onChange(updateBat)
    step.onChange(updateSteps)

    // Sensor callbacks can be missed while the screen is off.
    createWidget(widget.WIDGET_DELEGATE, { resume_call: updateAll })
  },
})
