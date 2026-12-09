import { Button, styled } from '@mui/material';
import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { uploadService } from '../../../api/services';
import { IMAGE_BASE } from '../../../utils/imageUtils';
import { handleApiError } from '../../../api/errorHandler';

function ImageInput({ handleImageDelete, deleteText = "Очистить", id, formik, instanceId = 0, instanceName, singleMode = false, mode }) {
    const [selectedFile, setSelectedFile] = useState(null);
    const [isUploaded, setIsUploaded] = useState(true);
    const [imagePreview, setImagePreview] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState(null);

    const fileInputRef = useRef(null);

    const splittedInstance = instanceName.split('_');
    const langTag = (splittedInstance.length === 3) ? ('_' + splittedInstance[2]) : "";

    const defaultCheckUploaded = useCallback(
        (currentId, uploaded) => {
            formik.setFieldValue('imagesUploaded', uploaded);
        },
        [formik]
    );

    const checkUploaded = formik.values.imagesUploaded !== undefined
        ? defaultCheckUploaded
        : () => { };

    const existingImage = useMemo(() => {
        if (singleMode) {
            const imageValue = formik.values[`image${langTag}`];
            return typeof imageValue === 'string' ? { url: imageValue } : null;
        }
        return formik.values.image?.find(img => img.id === id && img.url !== '') || null;
    }, [formik.values, singleMode, langTag, id]);

    useEffect(() => {
        if (mode === 'Редактировать') {
            const actuallyUploaded = !!existingImage?.url;
            if (isUploaded !== actuallyUploaded) {
                setIsUploaded(actuallyUploaded);
                checkUploaded(id, actuallyUploaded);
            }
        }
    }, [existingImage?.url, mode, id, checkUploaded, isUploaded]);

    useEffect(() => {
        if (singleMode && !formik.values[`image${langTag}`] && isUploaded) {
            setImagePreview(null);
        }
    }, [formik.values, langTag, singleMode, isUploaded]);

    useEffect(() => {
        if (selectedFile) {
            const previewUrl = URL.createObjectURL(selectedFile);
            setImagePreview(previewUrl);

            return () => {
                URL.revokeObjectURL(previewUrl);
            };
        }
    }, [selectedFile]);

    const VisuallyHiddenInput = styled('input')({
        clip: 'rect(0 0 0 0)',
        clipPath: 'inset(50%)',
        height: 1,
        overflow: 'hidden',
        position: 'absolute',
        bottom: 0,
        left: 0,
        whiteSpace: 'nowrap',
        width: 1,
    });

    const handleFileSelect = (e) => {
        const file = e.target.files[0];

        if (!file) {
            return;
        }

        const validExtensions = ['image/png', 'image/jpeg', 'image/jpg'];

        if (validExtensions.includes(file.type)) {

            setSelectedFile(file);

            setIsUploaded(false);
            checkUploaded(id, false);
            setError(null);
        } else {
            setError("Пожалуйста, выберите файл формата .png, .jpg или .jpeg.");
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) {
            setError("Пожалуйста, сначала выберите файл");
            return;
        }

        setIsUploading(true);
        setError(null);

        try {
            const uploadedImage = await uploadService.uploadImage(selectedFile, instanceId || 0);

            if (uploadedImage) {
                if (singleMode) {
                    formik.setFieldValue(`image${langTag}`, uploadedImage.image);
                } else {
                    const { id: uploadedImageId, image } = uploadedImage;
                    const url = image;
                    const updatedImages = [...formik.values.image];
                    const existingImageIndex = updatedImages.findIndex((img) => img.id === id);

                    if (existingImageIndex !== -1) {
                        updatedImages[existingImageIndex] = { id: uploadedImageId, url };
                    } else {
                        updatedImages.push({ id: uploadedImageId, url });
                    }
                    formik.setFieldValue('image', updatedImages);
                }

                setSelectedFile(null);
                setIsUploaded(true);
                checkUploaded(id, true);

                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            }
        } catch (error) {
            handleApiError(error, setError, 'Произошла ошибка при загрузке изображения');
        } finally {
            setIsUploading(false);
        }
    };

    const handleDeleteImage = async () => {
        setError(null);

        try {
            if (existingImage && !singleMode) {
                await uploadService.deleteImageById(existingImage.id);
            }

            if (singleMode && formik.values[`image${langTag}`]) {
                await uploadService.deleteImageByPath(formik.values[`image${langTag}`]);
                formik.setFieldValue(`image${langTag}`, '');
            } else {
                if (handleImageDelete) {
                    handleImageDelete(id);
                }
            }

            setSelectedFile(null);
            setImagePreview(null);
            setIsUploaded(false);
            checkUploaded(id, false);

            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        } catch (error) {
            handleApiError(error, setError, 'Не удалось удалить изображение');
        }
    };

    const openFileSelector = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    return (
        <div className='border-2 rounded-lg border-beige-dark my-2 p-1'>
            <div className="flex justify-between h-16">
                <div className="inline mr-8 text-beige">
                    {imagePreview || (existingImage && existingImage.url) ? (
                        <img
                            src={(imagePreview || `${IMAGE_BASE}${existingImage.url.split('\\').pop()}`)}
                            alt="Миниатюра"
                            style={{ maxWidth: '8rem', maxHeight: '4rem', objectFit: 'cover' }}
                            onError={(e) => {
                                console.error("Ошибка загрузки изображения:", e.target.src);
                                setError("Не удалось загрузить миниатюру изображения");
                            }}
                        />
                    ) : (
                        "Файл не выбран"
                    )}
                </div>
                <Button
                    onClick={openFileSelector}
                    variant="contained"
                    color="secondary"
                    sx={{ flexGrow: 1, marginRight: 2, marginTop: 0 }}
                    disabled={isUploading}
                >
                    Выбрать файл...
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".png, .jpg, .jpeg"
                        onChange={handleFileSelect}
                        style={{ display: 'none' }}
                    />
                </Button>
                <Button
                    variant="contained"
                    color="secondary"
                    sx={{ flexGrow: 1, marginRight: 2, marginTop: 0 }}
                    onClick={handleUpload}
                    disabled={isUploading || !selectedFile}
                >
                    {isUploading ? 'Загрузка...' : 'Загрузить изображение'}
                </Button>
                <Button
                    variant="contained"
                    color="error"
                    sx={{ flexGrow: 1, marginRight: 0, marginTop: 0 }}
                    onClick={handleDeleteImage}
                    disabled={isUploading}
                >
                    {deleteText}
                </Button>
            </div>
            {!isUploaded && <p className='text-red text-sm text-right'>Изображение выбрано, но не загружено</p>}
            {error && <p className='text-red text-sm text-right'>{error}</p>}

            {selectedFile && (
                <p className='text-green text-sm text-right'>
                    Выбран файл: {selectedFile.name} ({Math.round(selectedFile.size / 1024)} КБ)
                </p>
            )}
        </div>
    );
}

export default ImageInput;