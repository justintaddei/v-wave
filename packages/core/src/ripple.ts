import type { RippleOptions } from './options'
import type { Vector } from './types'
import { createContainer } from './utils/create-container-element'
import { createRippleElement } from './utils/create-ripple-element'
import { getDistanceToFurthestCorner } from './utils/get-distance-to-furthest-corner'
import { getRelativePointer } from './utils/get-relative-pointer'
import { restoreParentElementStyles, saveParentElementStyles } from './utils/parent-element-styles'
import { triggerIsController } from './utils/trigger-is-controller'
import {
  decrementRippleCount,
  deleteRippleCount,
  getRippleCount,
  incrementRippleCount,
} from './utils/ripple-count'

// 2.05 is magic.
// Values smaller than this seem to cause the ripple to stop
// just short of the edge of the element sometimes.
// (probably due to floating point precision)
const SCALE_FACTOR = 2.05

const ripple = (screenPos: Vector, el: HTMLElement, options: RippleOptions) => {
  if (options.disabled) return
  if (options.respectDisabledAttribute && el.hasAttribute('disabled')) return
  if (
    options.respectPrefersReducedMotion &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return

  const rect = el.getBoundingClientRect()
  const computedStyles = window.getComputedStyle(el)

  const relativePos = getRelativePointer(screenPos, rect)
  const size = SCALE_FACTOR * getDistanceToFurthestCorner(relativePos, rect)

  // We're creating a container for the "ripple" with `overflow: hidden`
  // because if we were to set `overflow: hidden` on `el` we
  // risk altering its appearance.
  const existingRippleContainer = el.querySelector('[data-material-ripple-container-internal]')
  const rippleContainer =
    existingRippleContainer ?? createContainer(computedStyles, options.tagName)
  const rippleEl = createRippleElement(relativePos, size, options)

  // Keep track of how many ripples are active on this element.
  // We use this to know when it's safe to remove the ripple container.
  incrementRippleCount(el)

  // We rely on absolute positioning, so we need to make sure `el`'s position is non-static
  saveParentElementStyles(el, computedStyles)

  rippleContainer.appendChild(rippleEl)

  if (!existingRippleContainer) el.appendChild(rippleContainer)

  let shouldDissolveRipple = !options.waitForRelease
  const releaseRipple = (e?: PointerEvent) => {
    if (typeof e !== 'undefined') {
      document.removeEventListener('pointerup', releaseRipple)
      document.removeEventListener('pointercancel', releaseRipple)
    }

    if (shouldDissolveRipple) dissolveRipple()
    else shouldDissolveRipple = true
  }

  const dissolveRipple = () => {
    rippleEl.style.transition = `opacity ${options.dissolveDuration}s linear`
    rippleEl.style.opacity = '0'

    setTimeout(() => {
      rippleEl.remove()
      decrementRippleCount(el)

      if (getRippleCount(el) === 0) {
        deleteRippleCount(el)
        rippleContainer.remove()
        restoreParentElementStyles(el)
      }
    }, options.dissolveDuration * 1000)
  }

  if (options.waitForRelease) {
    if (triggerIsController(options.trigger)) {
      options.trigger._set_release(releaseRipple)
    } else {
      document.addEventListener('pointerup', releaseRipple)
      document.addEventListener('pointercancel', releaseRipple)
    }
  }

  const token = setTimeout(() => {
    document.removeEventListener('pointercancel', cancelRipple)

    requestAnimationFrame(() => {
      rippleEl.style.transform = 'translate(-50%, -50%) scale(1)'
      rippleEl.style.opacity = `${options.finalOpacity}`

      setTimeout(() => releaseRipple(), options.duration * 1000)
    })
  }, options.cancellationPeriod)

  const cancelRipple = () => {
    clearTimeout(token)

    rippleEl.remove()
    decrementRippleCount(el)

    if (getRippleCount(el) === 0) {
      deleteRippleCount(el)
      // Only reset the style after all active ripples have been removed
      rippleContainer.remove()
      restoreParentElementStyles(el)
    }

    document.removeEventListener('pointerup', releaseRipple)
    document.removeEventListener('pointercancel', releaseRipple)
    document.removeEventListener('pointercancel', cancelRipple)
  }

  if (triggerIsController(options.trigger)) {
    options.trigger._set_cancel(cancelRipple)
  } else {
    document.addEventListener('pointercancel', cancelRipple)
  }
}

export { ripple }
