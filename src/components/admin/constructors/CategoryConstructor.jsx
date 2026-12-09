import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import { useLocation, useNavigate } from 'react-router-dom';
import Popup from '../../Popup';
import { Button, Alert, Snackbar } from '@mui/material';
import Loading from '../../Loading';
import ErrorPage from '../../ErrorPage';
import * as Yup from "yup";
import ImageInput from './ImageInput';
import { adminService } from '../../../api/services';

function CategoryConstructor({ mode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = location.state || {};
  const [activeSections, setActiveSections] = useState([]);
  const [inactiveSections, setInactiveSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPopupVisible, setPopupVisible] = useState(false);
  const [popupMessage, setPopupMessage] = useState('');
  const [alertInfo, setAlertInfo] = useState({ open: false, message: '', severity: 'info' });

  const closeAlert = () => setAlertInfo({ ...alertInfo, open: false });
  const closePopup = () => setPopupVisible(false);

  const formik = useFormik({
    initialValues: {
      sectionid: '',
      title_ru: '',
      title_de: '',
      description_ru: '',
      description_de: '',
      image: '',
      imagesUploaded: true,
      isActive: true,
    },
    validationSchema:
      Yup.object({
        sectionid: Yup.string()
          .required("Обязательное"),
        title_ru: Yup.string()
          .min(2, "Минимум 2 символа")
          .max(40, "Максимум 40 символов")
          .required("Обязательное"),
        title_de: Yup.string()
          .min(2, "Минимум 2 символа")
          .max(40, "Максимум 40 символов")
          .required("Обязательное"),
      }),
    onSubmit: async (values) => {
      try {
        setLoading(true);
        const { imagesUploaded, ...restValues } = values;

        let response;
        if (mode === 'Добавить') {
          response = await adminService.createCategory(restValues);
        } else {
          response = await adminService.updateCategory(id, restValues);
        }

        setPopupMessage('Успешно');
        setAlertInfo({
          open: true,
          message: `Категория успешно ${mode === 'Добавить' ? 'создана' : 'обновлена'}`,
          severity: 'success'
        });

        if (mode === 'Добавить') {
          formik.resetForm();
        }

        setLoading(false);
      } catch (error) {
        console.error('Ошибка при сохранении категории:', error);
        setPopupMessage('Ошибка');
        setAlertInfo({
          open: true,
          message: error.apiError?.message || 'Произошла ошибка при сохранении категории',
          severity: 'error'
        });
        setLoading(false);
      }
      setPopupVisible(true);
    },
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const activeData = await adminService.getSections(true);
        setActiveSections(activeData);

        const inactiveData = await adminService.getSections(false);
        setInactiveSections(inactiveData);

        if (id) {
          const categoryData = await adminService.getCategoryById(id);
          formik.setValues({
            sectionid: categoryData.sectionid || '',
            title_ru: categoryData.title_ru || '',
            title_de: categoryData.title_de || '',
            description_ru: categoryData.description_ru || '',
            description_de: categoryData.description_de || '',
            image: categoryData.image || '',
            imagesUploaded: true,
            isActive: categoryData.isActive || false,
          });
        }

        setLoading(false);
      } catch (err) {
        console.error('Ошибка при загрузке данных:', err);
        setError(err.apiError?.message || err.message || 'Ошибка загрузки данных');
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

  const handleCancel = () => {
    navigate(`/admin/categories`);
  };

  if (loading) {
    return <Loading />
  }

  if (error) {
    return <ErrorPage message={"Ошибка загрузки: " + error} />;
  }

  return (
    <form className="bg-cream px-4" onSubmit={formik.handleSubmit}>
      <h1 className="flex justify-center py-3 text-3xl text-beige">{mode} категорию</h1>
      <label className="text-beige text-xl">
        Раздел:
        <select
          name="sectionid"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.sectionid}
          className="input-txt mt-2 mb-0"
        >
          <option value="">Выберите раздел (Обязательное)</option>
          {activeSections.map((section) => (
            <option className='bg-cream-dark' key={section.id} value={section.id}>
              {section.title_ru}
            </option>
          ))}
          {inactiveSections.map((section) => (
            <option className='bg-red-dark text-cream-dark' key={section.id} value={section.id}>
              {section.title_ru}
            </option>
          ))}
        </select>
      </label>
      {formik.touched.sectionid && formik.errors.sectionid ? <p className='text-red text-sm'>{formik.errors.sectionid}</p> : null}
      <label className="text-beige text-xl block mt-3">
        Русский:
        <input
          type="text"
          autoComplete="off"
          name="title_ru"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.title_ru}
          placeholder="Заголовок категории на русском (Обязательное)"
          className="input-txt mt-1 mb-0"
        />
        {formik.touched.title_ru && formik.errors.title_ru ? <p className='text-red text-sm'>{formik.errors.title_ru}</p> : null}
        <input
          type="text"
          autoComplete="off"
          name="description_ru"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.description_ru}
          placeholder="Описание категории на русском"
          className="input-txt mt-2 mb-0"
        />
        {formik.touched.description_ru && formik.errors.description_ru ? <p className='text-red text-sm'>{formik.errors.description_ru}</p> : null}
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
          placeholder="Заголовок категории на немецком (Обязательное)"
          className="input-txt mt-1 mb-0"
        />
        {formik.touched.title_de && formik.errors.title_de ? <p className='text-red text-sm'>{formik.errors.title_de}</p> : null}
        <input
          type="text"
          autoComplete="off"
          name="description_de"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.description_de}
          placeholder="Описание категории на немецком"
          className="input-txt mt-2 mb-0"
        />
        {formik.touched.description_de && formik.errors.description_de ? <p className='text-red text-sm'>{formik.errors.description_de}</p> : null}
      </label>
      <label className="text-beige text-xl block mt-3">
        Изображение:
      </label>

      <ImageInput
        formik={formik}
        singleMode={true}
        mode={mode}
        instanceName="category_id"
      />

      <label className="text-beige text-xl block mt-1">
        <input
          type="checkbox"
          name="isActive"
          onChange={formik.handleChange}
          checked={formik.values.isActive}
          className="mt-5 mr-2"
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

export default CategoryConstructor;