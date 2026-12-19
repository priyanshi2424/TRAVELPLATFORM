
import { useEffect, useRef, useState } from 'react'
import {
  ImagePlus,
  LoaderCircle,
  Star,
  Trash2,
  Upload,
} from 'lucide-react'

import api from '../../services/api.js'

const categories = [
  { value: 'exterior', label: 'Exterior' },
  { value: 'living_room', label: 'Living room' },
  { value: 'bedroom', label: 'Bedroom' },
  { value: 'bathroom', label: 'Bathroom' },
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'dining_area', label: 'Dining area' },
  { value: 'amenities', label: 'Amenities' },
  { value: 'view', label: 'View' },
  { value: 'other', label: 'Other' },
]

const inputClass =
  'rounded-lg border border-white/10 bg-[#202427] px-3 py-2 text-xs text-[#F5F3EF] outline-none focus:border-[#D6A66A]'

function AccommodationImageManager({ accommodationId, initialImages = [] }) {
  const fileInputRef = useRef(null)

  const [images, setImages] = useState(initialImages)
  const [selectedFiles, setSelectedFiles] = useState([])
  const [uploading, setUploading] = useState(false)
  const [processingId, setProcessingId] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    setImages(initialImages)
  }, [initialImages])

  const refreshImages = async () => {
    const response = await api.get(
      `/hosts/accommodations/${accommodationId}`
    )

    const accommodation = response.data.accommodation

    setImages(accommodation?.images || [])
  }

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files || [])

    setErrorMessage('')
    setSuccessMessage('')

    if (files.length > 5) {
      setSelectedFiles([])
      event.target.value = ''
      setErrorMessage('You can select a maximum of 5 images at a time.')
      return
    }

    const invalidFile = files.find(
      (file) =>
        !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
        file.size > 5 * 1024 * 1024
    )

    if (invalidFile) {
      setSelectedFiles([])
      event.target.value = ''
      setErrorMessage(
        'Only JPG, PNG and WebP images up to 5 MB each are allowed.'
      )
      return
    }

    setSelectedFiles(files)
  }

  const handleUpload = async (event) => {
    event.preventDefault()

    if (!selectedFiles.length) {
      setErrorMessage('Please select at least one image.')
      return
    }

    setUploading(true)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      const formData = new FormData()

      selectedFiles.forEach((file) => {
        formData.append('images', file)
      })

      await api.post(
        `/hosts/accommodations/${accommodationId}/images`,
        formData
      )

      await refreshImages()

      setSelectedFiles([])

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

      setSuccessMessage('Property photos uploaded successfully.')
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          'Unable to upload property photos.'
      )
    } finally {
      setUploading(false)
    }
  }

  const handleSetCover = async (imageId) => {
    setProcessingId(imageId)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      await api.patch(
        `/hosts/accommodations/${accommodationId}/images/${imageId}/cover`
      )

      await refreshImages()
      setSuccessMessage('Cover photo updated.')
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          'Unable to update the cover photo.'
      )
    } finally {
      setProcessingId('')
    }
  }

  const handleCategoryChange = async (imageId, category) => {
    setProcessingId(imageId)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      await api.patch(
        `/hosts/accommodations/${accommodationId}/images/${imageId}/category`,
        { category }
      )

      await refreshImages()
      setSuccessMessage('Photo category updated.')
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          'Unable to update the photo category.'
      )
    } finally {
      setProcessingId('')
    }
  }

  const handleDelete = async (imageId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this property photo?'
    )

    if (!confirmed) return

    setProcessingId(imageId)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      await api.delete(
        `/hosts/accommodations/${accommodationId}/images/${imageId}`
      )

      await refreshImages()
      setSuccessMessage('Photo deleted successfully.')
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          'Unable to delete this photo.'
      )
    } finally {
      setProcessingId('')
    }
  }

  return (
    <section className="space-y-6 rounded-2xl border border-white/10 bg-[#191D20] p-6 sm:p-8">
      <div>
        <div className="flex items-center gap-3">
          <ImagePlus className="text-[#D6A66A]" size={23} />
          <h2 className="text-xl font-semibold">Property photos</h2>
        </div>

        <p className="mt-2 text-sm text-[#A7AAAC]">
          Upload genuine photos of your property and choose the
          main cover photo.
        </p>
      </div>

      <form onSubmit={handleUpload} className="space-y-4">
        <div className="rounded-xl border border-dashed border-white/20 bg-[#202427] p-6 text-center">
          <Upload className="mx-auto text-[#D6A66A]" size={28} />

          <p className="mt-3 text-sm font-medium">
            Select property photos
          </p>

          <p className="mt-1 text-xs text-[#A7AAAC]">
            JPG, PNG or WebP · Maximum 5 MB per image · Up to 5
            images per upload
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFileChange}
            className="mt-5 block w-full text-sm text-[#A7AAAC] file:mr-3 file:rounded-lg file:border-0 file:bg-[#D6A66A] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#121416]"
          />
        </div>

        {selectedFiles.length > 0 && (
          <div className="rounded-lg bg-[#202427] p-4">
            <p className="mb-2 text-sm font-medium">
              Selected photos ({selectedFiles.length})
            </p>

            {selectedFiles.map((file, index) => (
              <p
                key={`${file.name}-${index}`}
                className="truncate py-1 text-xs text-[#A7AAAC]"
              >
                {file.name}
              </p>
            ))}
          </div>
        )}

        <button
          type="submit"
          disabled={uploading || selectedFiles.length === 0}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#D6A66A] px-5 py-3 text-sm font-semibold text-[#121416] hover:bg-[#e5b87e] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {uploading ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Upload size={17} />
          )}

          {uploading ? 'Uploading photos...' : 'Upload photos'}
        </button>
      </form>

      {errorMessage && (
        <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {errorMessage}
        </p>
      )}

      {successMessage && (
        <p className="rounded-lg border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-400">
          {successMessage}
        </p>
      )}

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-medium">Uploaded photos</h3>
          <span className="text-xs text-[#A7AAAC]">
            {images.length} photos
          </span>
        </div>

        {images.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#202427] px-5 py-10 text-center">
            <ImagePlus
              className="mx-auto text-[#777B7D]"
              size={30}
            />
            <p className="mt-3 text-sm text-[#A7AAAC]">
              No property photos uploaded yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {images.map((image) => (
              <div
                key={image._id}
                className="overflow-hidden rounded-xl border border-white/10 bg-[#202427]"
              >
                <div className="relative aspect-[4/3] bg-[#121416]">
                  <img
                    src={image.url}
                    alt="Property"
                    className="h-full w-full object-cover"
                  />

                  {image.isCover && (
                    <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-[#D6A66A] px-3 py-1 text-xs font-semibold text-[#121416]">
                      <Star size={12} fill="currentColor" />
                      Cover photo
                    </span>
                  )}
                </div>

                <div className="space-y-3 p-4">
                  <div>
                    <label className="text-xs text-[#A7AAAC]">
                      Photo category
                    </label>

                    <select
                      value={image.category || 'other'}
                      disabled={processingId === image._id}
                      onChange={(event) =>
                        handleCategoryChange(
                          image._id,
                          event.target.value
                        )
                      }
                      className={`${inputClass} mt-2 w-full`}
                    >
                      {categories.map((category) => (
                        <option
                          key={category.value}
                          value={category.value}
                        >
                          {category.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {!image.isCover && (
                      <button
                        type="button"
                        disabled={Boolean(processingId)}
                        onClick={() => handleSetCover(image._id)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#D6A66A]/40 px-3 py-2 text-xs text-[#D6A66A] hover:bg-[#D6A66A]/10 disabled:opacity-50"
                      >
                        <Star size={14} />
                        Set as cover
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={Boolean(processingId)}
                      onClick={() => handleDelete(image._id)}
                      className="flex items-center justify-center gap-2 rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 disabled:opacity-50"
                    >
                      {processingId === image._id ? (
                        <LoaderCircle
                          size={14}
                          className="animate-spin"
                        />
                      ) : (
                        <Trash2 size={14} />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default AccommodationImageManager
