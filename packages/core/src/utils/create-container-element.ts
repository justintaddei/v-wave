/**
 * Creates a container element for the ripple.
 */
export const createContainer = (
  {
    borderTopLeftRadius,
    borderTopRightRadius,
    borderBottomLeftRadius,
    borderBottomRightRadius,
  }: CSSStyleDeclaration,
  tagName: string,
) => {
  const rippleContainer = document.createElement(tagName)

  rippleContainer.style.top = '0'
  rippleContainer.style.left = '0'
  rippleContainer.style.width = '100%'
  rippleContainer.style.height = '100%'
  rippleContainer.style.display = 'block'
  rippleContainer.style.position = 'absolute'
  rippleContainer.style.borderRadius = `${borderTopLeftRadius} ${borderTopRightRadius} ${borderBottomRightRadius} ${borderBottomLeftRadius}`
  rippleContainer.style.overflow = 'hidden'
  rippleContainer.style.pointerEvents = 'none'

  rippleContainer.dataset.materialRippleContainerInternal = 'true'

  return rippleContainer
}
