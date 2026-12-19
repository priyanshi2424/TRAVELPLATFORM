
const WISHLIST_KEY = 'travelplatform_wishlist'

// Supports numeric sample IDs and MongoDB string IDs.
const isValidId = (id) => {
  return (
    Number.isInteger(id) ||
    (typeof id === 'string' && id.trim().length > 0)
  )
}

export const getWishlistIds = () => {
  try {
    const savedWishlist = localStorage.getItem(WISHLIST_KEY)

    if (!savedWishlist) return []

    const parsedWishlist = JSON.parse(savedWishlist)

    if (!Array.isArray(parsedWishlist)) return []

    return parsedWishlist.filter(isValidId)
  } catch (error) {
    console.error('Unable to read wishlist:', error)
    return []
  }
}

export const saveWishlistIds = (ids) => {
  try {
    const validIds = Array.isArray(ids)
      ? [...new Set(ids.filter(isValidId))]
      : []

    localStorage.setItem(
      WISHLIST_KEY,
      JSON.stringify(validIds)
    )
  } catch (error) {
    console.error('Unable to save wishlist:', error)
  }
}

export const toggleWishlistId = (id) => {
  if (!isValidId(id)) return getWishlistIds()

  const currentIds = getWishlistIds()

  const updatedIds = currentIds.includes(id)
    ? currentIds.filter((item) => item !== id)
    : [...currentIds, id]

  saveWishlistIds(updatedIds)

  return updatedIds
}

export const isInWishlist = (id) => {
  return isValidId(id) && getWishlistIds().includes(id)
}

