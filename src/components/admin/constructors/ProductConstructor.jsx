import React, { useCallback, useEffect, useState } from 'react';
import { useFormik } from 'formik';
import Popup from '../../Popup';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Alert, Snackbar, Box, Typography, Paper } from '@mui/material';
import * as Yup from "yup";
import Loading from '../../Loading';
import ErrorPage from '../../ErrorPage';
import ImageInput from './ImageInput';
import SizePriceInput from './SizePriceInput';
import { adminService } from '../../../api/services';

function ProductConstructor({ mode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = location.state || {};
  const [activeCategories, setActiveCategories] = useState([]);
  const [inactiveCategories, setInactiveCategories] = useState([]);
  const [options, setOptions] = useState([]);
  const [filters, setFilters] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPopupVisible, setPopupVisible] = useState(false);
  const [popupMessage, setPopupMessage] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState({
    ingredients: false,
    options: false,
    filters: false
  });
  const [imageInputs, setImageInputs] = useState([]);
  const [nextId, setNextId] = useState(0);
  const [alertInfo, setAlertInfo] = useState({ open: false, message: '', severity: 'info' });

  const closeAlert = () => setAlertInfo({ ...alertInfo, open: false });
  const closePopup = () => setPopupVisible(false);

  useEffect(() => {
    const handleClickOutside = (e) => {
      const isAnyDropdownOpen = Object.values(dropdownOpen).some(status => status);
      if (!isAnyDropdownOpen) return;

      setDropdownOpen({
        ingredients: false,
        options: false,
        filters: false
      });
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [dropdownOpen]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const [
          categoriesActive,
          categoriesInactive,
          optionsData,
          filtersData,
          ingredientsData
        ] = await Promise.all([
          adminService.getCategories(true),
          adminService.getCategories(false),
          adminService.getOptions(),
          adminService.getFilters(),
          adminService.getIngredients()
        ]);

        setActiveCategories(categoriesActive);
        setInactiveCategories(categoriesInactive);
        setOptions(optionsData);
        setFilters(filtersData);
        setIngredients(ingredientsData);

        if (id) {
          const data = await adminService.getProductById(id);

          let formattedImages = [];

          if (data.image && Array.isArray(data.image) && data.image.length > 0) {
            const initialImageInputs = data.image.map(img => ({
              id: img.id
            }));
            setImageInputs(initialImageInputs);

            const imageIds = data.image.map(img => img.id);
            const nextIdValue = Math.max(...imageIds, 0) + 1;
            setNextId(nextIdValue);

            formattedImages = data.image.map(img => ({
              id: img.id,
              url: img.image
            }));
          }

          const sizeprices = Array.isArray(data.sizeprices)
            ? data.sizeprices.map(item => ({
              price: item.price || '',
              sizeid: item.sizeid || '',
              selected: false
            }))
            : [];

          const selectedIngredients = data.ingredients?.map(item => item.id) || [];
          const selectedOptions = data.bakeryoptionals?.map(item => item.id) || [];
          const selectedFilters = data.filters?.map(item => item.id) || [];

          formik.setValues({
            categoryid: data.categoryid?.toString() || '',
            title_ru: data.title_ru || '',
            title_de: data.title_de || '',
            description_ru: data.description_ru || '',
            description_de: data.description_de || '',
            image: formattedImages,
            allImagesUploaded: true,
            isActive: Boolean(data.isActive),
            sizeprices: sizeprices,
            ingredients: selectedIngredients,
            options: selectedOptions,
            filters: selectedFilters
          });
        }

        setLoading(false);
      } catch (err) {
        console.error('Ошибка при загрузке данных:', err);
        setError(err.apiError?.message || err.message || 'Ошибка при загрузке данных');
        setLoading(false);

        setAlertInfo({
          open: true,
          message: err.apiError?.message || 'Не удалось загрузить необходимые данные',
          severity: 'error'
        });
      }
    };

    fetchData();
  }, [id]);

  const formik = useFormik({
    initialValues: {
      categoryid: "",
      title_ru: '',
      title_de: '',
      description_ru: '',
      description_de: '',
      image: [],
      sizeprices: [],
      ingredients: [],
      options: [],
      filters: [],
      isActive: true,
      allImagesUploaded: true
    },
    validationSchema: Yup.object({
      categoryid: Yup.string()
        .required("Обязательное"),
      title_ru: Yup.string()
        .min(2, "Минимум 2 символа")
        .max(40, "Максимум 40 символов")
        .required("Обязательное"),
      title_de: Yup.string()
        .min(2, "Минимум 2 символа")
        .max(40, "Максимум 40 символов")
        .required("Обязательное"),
      image: Yup.array()
        .min(1, "Должно быть хотя бы одно изображение")
        .max(20, "Не может быть больше 20 изображений"),
      allImagesUploaded: Yup.boolean()
        .oneOf([true], "Загрузите все изображения или удалите лишние"),
      ingredients: Yup.array()
        .min(1, "Должна быть хотя бы одна начинка")
        .required("Обязательное"),
      sizeprices: Yup.array().of(
        Yup.object().shape({
          price: Yup.number()
            .positive("Только положительное число")
            .required("Обязательное"),
          sizeid: Yup.string()
            .required("Обязательное")
        })
      ).min(1, "Необходимо выбрать хотя бы один размер и цену")
    }),
    onSubmit: async (values) => {
      try {
        setLoading(true);
        const { options, allImagesUploaded, ...restValues } = values;

        const formattedValues = {
          ...restValues,
          categoryid: Number(values.categoryid),
          ingredients: values.ingredients?.map(id => ({ id })) || [],
          bakeryoptionals: values.options?.map(id => ({ id })) || [],
          filters: values.filters?.map(id => ({ id })) || [],
          sizeprices: values.sizeprices
            .filter(sp => sp.sizeid && sp.price)
            .map(sp => ({
              sizeid: Number(sp.sizeid),
              price: Number(sp.price)
            }))
        };

        let response;
        if (mode === 'Добавить') {
          response = await adminService.createProduct(formattedValues);
        } else {
          response = await adminService.updateProduct(id, formattedValues);
        }

        setPopupMessage('Успешно');
        setAlertInfo({
          open: true,
          message: `Продукт успешно ${mode === 'Добавить' ? 'создан' : 'обновлен'}`,
          severity: 'success'
        });

        if (mode === 'Добавить') {
          formik.resetForm();
          setImageInputs([]);
          setNextId(0);
        }

        setLoading(false);
      } catch (error) {
        console.error('Ошибка при сохранении продукта:', error);
        setPopupMessage('Ошибка');
        setAlertInfo({
          open: true,
          message: error.apiError?.message || 'Произошла ошибка при сохранении продукта',
          severity: 'error'
        });
        setLoading(false);
      }
      setPopupVisible(true);
    },
  });

  const toggleDropdown = (field) => {
    setDropdownOpen(prev => ({
      ...prev,
      [field]: !prev[field],
      ...(Object.fromEntries(
        Object.keys(prev)
          .filter(key => key !== field)
          .map(key => [key, false])
      ))
    }));
  };

  const handleCheckboxChange = (e, field) => {
    const value = parseInt(e.target.value);
    const checked = e.target.checked;
    const currentValues = formik.values[field] || [];
    if (checked) {
      formik.setFieldValue(field, [...currentValues, value]);
    } else {
      formik.setFieldValue(field, currentValues.filter((item) => item !== value));
    }
  };

  const handleClickInsideDropdown = (e) => {
    e.stopPropagation();
  };

  const renderDropdown = (field, items, titleField = 'title_ru') => (
    <div className="relative mb-4">
      <Button
        variant="outlined"
        color="secondary"
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          toggleDropdown(field);
        }}
        className="w-full"
        style={{ justifyContent: "space-between", textAlign: "left" }}
      >
        Выберите {field === 'ingredients' ? 'начинки' : field === 'options' ? 'опции' : 'фильтры'}
        <span>{formik.values[field]?.length || 0} выбрано</span>
      </Button>

      {dropdownOpen[field] && (
        <Paper
          className="absolute z-10 w-full mt-1 max-h-60 overflow-auto"
          onClick={handleClickInsideDropdown}
        >
          {items.map((item) => (
            <Box key={item.id} className="flex items-center justify-between py-2 px-4 hover:bg-gray-100">
              <label className="flex items-center w-full cursor-pointer">
                <input
                  type="checkbox"
                  value={item.id}
                  checked={formik.values[field]?.includes(item.id) || false}
                  onChange={(e) => handleCheckboxChange(e, field)}
                  className="mr-2"
                />
                <Typography>{item[titleField]}</Typography>
              </label>
            </Box>
          ))}
        </Paper>
      )}

      {formik.touched[field] && formik.errors[field] && (
        <Typography color="error" variant="caption">
          {formik.errors[field]}
        </Typography>
      )}
    </div>
  );

  const handleCancel = () => {
    navigate(`/admin/products`);
  };

  const handleAddImage = () => {
    setImageInputs([...imageInputs, { id: nextId }]);
    setNextId(nextId + 1);
  };

  const handleDeleteImage = (id) => {
    setImageInputs(imageInputs.filter(img => img.id !== id));

    const updatedImages = formik.values.image.filter(img => img.id !== id);
    formik.setFieldValue('image', updatedImages);
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return <ErrorPage message={"Ошибка загрузки: " + error} />;
  }

  return (
    <form className="bg-cream px-4" onSubmit={formik.handleSubmit}>
      <h1 className="flex justify-center py-3 text-3xl text-beige">{mode} продукт</h1>

      <label className="text-beige text-xl">
        Категория:
        <select
          name="categoryid"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.categoryid}
          className="input-txt mt-2 mb-0"
        >
          <option value="">Выберите категорию (Обязательное)</option>
          {activeCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.title_ru}
            </option>
          ))}
          {inactiveCategories.map((category) => (
            <option key={category.id} value={category.id} className="text-red-dark">
              {category.title_ru} (Неактивная)
            </option>
          ))}
        </select>
      </label>
      {formik.touched.categoryid && formik.errors.categoryid ? (
        <p className='text-red text-sm'>{formik.errors.categoryid}</p>
      ) : null}

      <label className="text-beige text-xl block mt-3">
        Русский:
        <input
          type="text"
          autoComplete="off"
          name="title_ru"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.title_ru}
          placeholder="Заголовок продукта на русском (Обязательное)"
          className="input-txt mt-1 mb-0"
        />
        {formik.touched.title_ru && formik.errors.title_ru ? (
          <p className='text-red text-sm'>{formik.errors.title_ru}</p>
        ) : null}
        <textarea
          name="description_ru"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.description_ru}
          placeholder="Описание продукта на русском"
          className="input-txt mt-2 h-24"
        />
      </label>

      <label className="text-beige text-xl block mt-3">
        Немецкий:
        <input
          type="text"
          autoComplete="off"
          name="title_de"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.title_de}
          placeholder="Заголовок продукта на немецком (Обязательное)"
          className="input-txt mt-1 mb-0"
        />
        {formik.touched.title_de && formik.errors.title_de ? (
          <p className='text-red text-sm'>{formik.errors.title_de}</p>
        ) : null}
        <textarea
          name="description_de"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.description_de}
          placeholder="Описание продукта на немецком"
          className="input-txt mt-2 h-24"
        />
      </label>

      <div className="mt-4">
        <label className="text-beige text-xl block">
          Изображения:
          {formik.touched.image && formik.errors.image ? (
            <p className='text-red text-sm'>{formik.errors.image}</p>
          ) : null}
        </label>

        {imageInputs.map((input) => (
          <div key={input.id} className="mb-2">
            <ImageInput
              id={input.id}
              formik={formik}
              handleImageDelete={handleDeleteImage}
              mode={mode}
              instanceName="product_id"
            />
          </div>
        ))}

        <Button
          variant="contained"
          color="secondary"
          type="button"
          onClick={handleAddImage}
          className="mt-2"
        >
          Добавить изображение
        </Button>

        {formik.touched.allImagesUploaded && formik.errors.allImagesUploaded ? (
          <p className='text-red text-sm mt-1'>{formik.errors.allImagesUploaded}</p>
        ) : null}
      </div>

      <div className="mt-4">
        <label className="text-beige text-xl block">
          Размеры и цены:
          {formik.touched.sizeprices && formik.errors.sizeprices ? (
            <p className='text-red text-sm'>{formik.errors.sizeprices}</p>
          ) : null}
        </label>

        {formik.values.sizeprices.map((sizePrice, index) => (
          <SizePriceInput
            key={index}
            index={index}
            formik={formik}
            handleDelete={(idx) => {
              const updatedSizeprices = [...formik.values.sizeprices];
              updatedSizeprices.splice(idx, 1);
              formik.setFieldValue('sizeprices', updatedSizeprices);
            }}
          />
        ))}

        <Button
          variant="contained"
          color="secondary"
          type="button"
          onClick={() => {
            const newSizePrice = {
              price: '',
              sizeid: '',
              selected: false
            };

            formik.setFieldValue(
              'sizeprices',
              [...formik.values.sizeprices, newSizePrice]
            );
          }}
          className="mt-2"
        >
          Добавить размер/цену
        </Button>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Typography variant="h6" className="text-beige mb-2">
            Начинки:
          </Typography>
          {renderDropdown('ingredients', ingredients)}
        </div>

        <div>
          <Typography variant="h6" className="text-beige mb-2">
            Дополнительные опции:
          </Typography>
          {renderDropdown('options', options)}
        </div>

        <div>
          <Typography variant="h6" className="text-beige mb-2">
            Фильтры:
          </Typography>
          {renderDropdown('filters', filters)}
        </div>
      </div>

      <label className="text-beige text-xl block mt-4">
        <input
          type="checkbox"
          name="isActive"
          onChange={formik.handleChange}
          checked={formik.values.isActive}
          className="mr-2"
        />
        Сделать активным
      </label>

      <div className="flex justify-between my-4">
        <Button
          type="button"
          variant="outlined"
          color="secondary"
          onClick={handleCancel}
          sx={{ flexGrow: 1, marginRight: 1 }}
        >
          Отменить
        </Button>
        <Button
          type="submit"
          variant="contained"
          color="secondary"
          sx={{ flexGrow: 1, marginLeft: 1 }}
          disabled={!formik.isValid || formik.isSubmitting}
        >
          {formik.isSubmitting ? 'Сохранение...' : 'Сохранить'}
        </Button>
      </div>

      {isPopupVisible && <Popup message={popupMessage} onClose={closePopup} />}

      <Snackbar
        open={alertInfo.open}
        autoHideDuration={6000}
        onClose={closeAlert}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={closeAlert} severity={alertInfo.severity}>
          {alertInfo.message}
        </Alert>
      </Snackbar>
    </form>
  );
}

export default ProductConstructor;