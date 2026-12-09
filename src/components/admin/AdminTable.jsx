import React, { useState, useEffect } from "react";
import { NavLink, useParams, useNavigate } from "react-router-dom";
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TableSortLabel,
    Checkbox,
    Paper,
    Toolbar,
    Typography,
    TablePagination,
    Button,
    Alert,
    Snackbar,
} from "@mui/material";
import Popup from "../Popup";
import Loading from "../Loading";
import ErrorPage from "../ErrorPage";
import { adminService } from "../../api/services";

function AdminTable({ items }) {
    const { entity } = useParams();
    const navigate = useNavigate();
    const [data, setData] = useState([]);
    const [columns, setColumns] = useState([]);
    const [order, setOrder] = useState("asc");
    const [orderBy, setOrderBy] = useState("");
    const [selected, setSelected] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isPopupVisible, setPopupVisible] = useState(false);
    const [popupMessage, setPopupMessage] = useState('');
    const [alertInfo, setAlertInfo] = useState({ open: false, message: '', severity: 'info' });

    const currentItem = items.find((item) => item.path.slice(1) === entity);

    const closePopup = () => setPopupVisible(false);
    const closeAlert = () => setAlertInfo({ ...alertInfo, open: false });

    const handleApiError = (error) => {
        console.error('API Error:', error);
        const message = error.apiError?.message || 'Произошла ошибка при выполнении операции';
        setAlertInfo({
            open: true,
            message,
            severity: 'error'
        });
        setLoading(false);
    };

    const handleSuccess = (message) => {
        setAlertInfo({
            open: true,
            message,
            severity: 'success'
        });
    };

    useEffect(() => {
        if (!currentItem) return;

        const fetchData = async () => {
            try {
                setLoading(true);

                let result;
                switch (entity) {
                    case 'sections':
                        result = await adminService.getSections();
                        break;
                    case 'categories':
                        result = await adminService.getCategories();
                        break;
                    case 'options':
                        result = await adminService.getOptions();
                        break;
                    case 'filters':
                        result = await adminService.getFilters();
                        break;
                    case 'sizes':
                        result = await adminService.getSizes();
                        break;
                    case 'ingredients':
                        result = await adminService.getIngredients();
                        break;
                    case 'products':
                        result = await adminService.getProducts();
                        break;
                    default:
                        const response = await fetch(`/api${currentItem.path}`, {
                            method: "GET",
                            headers: {
                                'Content-Type': 'application/json'
                            }
                        });
                        if (!response.ok) {
                            throw new Error(`Ошибка загрузки данных для: ${currentItem.title}`);
                        }
                        result = await response.json();
                }

                setData(result);
                setColumns(currentItem.columns);
                setLoading(false);
                setError(null);
            } catch (err) {
                handleApiError(err);
                setError(err.message || 'Произошла ошибка при загрузке данных');
            }
        };

        fetchData();
    }, [currentItem, entity]);

    if (loading) {
        return <Loading />
    }

    if (error) {
        return <ErrorPage message={"Ошибка загрузки: " + error} />;
    }

    const handleRequestSort = (property) => {
        const isAsc = orderBy === property;
        setOrder(isAsc ? "desc" : "asc");
        setOrderBy(property);
    };

    const sortedData = [...data].sort((a, b) => {
        if (!orderBy) return 0;

        const field = typeof orderBy === 'object' ? orderBy.field : orderBy;

        if (!a[field] && !b[field]) return 0;
        if (!a[field]) return 1;
        if (!b[field]) return -1;

        if (order === "asc") {
            return a[field] < b[field] ? -1 : 1;
        }
        return a[field] > b[field] ? -1 : 1;
    });

    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
            setSelected(data.map((item) => item.id));
            return;
        }
        setSelected([]);
    };

    const handleRowClick = (id) => {
        setSelected((prevSelected) =>
            prevSelected.includes(id)
                ? prevSelected.filter((item) => item !== id)
                : [...prevSelected, id]
        );
    };

    const isSelected = (id) => selected.includes(id);

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleDelete = async () => {
        if (!currentItem || selected.length === 0) return;

        try {
            setLoading(true);

            if (currentItem.deletable === null) return;

            const selectedRows = data.filter(row => selected.includes(row.id));
            const allInactive = selectedRows.every(row => row.isActive === false);
            const newState = allInactive;

            if (currentItem.deletable === false) {
                let updatedItems = [];

                for (const id of selected) {
                    let updatedItem;

                    switch (entity) {
                        case 'sections':
                            updatedItem = await adminService.toggleSectionActive(id, newState);
                            break;
                        case 'categories':
                            updatedItem = await adminService.toggleCategoryActive(id, newState);
                            break;
                        case 'options':
                            updatedItem = await adminService.toggleOptionActive(id, newState);
                            break;
                        case 'ingredients':
                            updatedItem = await adminService.toggleIngredientActive(id, newState);
                            break;
                        case 'products':
                            updatedItem = await adminService.toggleProductActive(id, newState);
                            break;
                        default:
                            const singularPath = currentItem.path.endsWith('s')
                                ? currentItem.path.slice(0, -1)
                                : currentItem.path;

                            const response = await fetch(
                                `/api${singularPath}/${id}/isactive/${newState}`,
                                {
                                    method: 'PATCH',
                                    headers: {
                                        'Content-Type': 'application/json'
                                    }
                                }
                            );

                            if (!response.ok) {
                                const errorText = await response.text();
                                throw new Error(
                                    `Ошибка ${response.status}: ${errorText || 'Неизвестная ошибка'}`
                                );
                            }
                            updatedItem = await response.json();
                    }

                    updatedItems.push(updatedItem);
                }

                const updatedData = data.map(row => {
                    const updatedItem = updatedItems.find(item => item.id === row.id);
                    return updatedItem || row;
                });

                setData(updatedData);
            }
            else {
                let deletedItems = [];

                for (const id of selected) {
                    let deletedItem;

                    switch (entity) {
                        case 'filters':
                            deletedItem = await adminService.deleteFilter(id);
                            break;
                        default:
                            const singularPath = currentItem.path.endsWith('s')
                                ? currentItem.path.slice(0, -1)
                                : currentItem.path;

                            const response = await fetch(`/api${singularPath}/${id}`, {
                                method: 'DELETE'
                            });

                            if (!response.ok) {
                                const errorText = await response.text();
                                throw new Error(
                                    `Ошибка ${response.status}: ${errorText || 'Неизвестная ошибка'}`
                                );
                            }

                            deletedItem = await response.json();
                    }

                    deletedItems.push(deletedItem);
                }

                const updatedData = data.filter(row => !selected.includes(row.id));
                setData(updatedData);
            }

            setSelected([]);
            setLoading(false);

            const actionType = currentItem.deletable
                ? "удаления"
                : allInactive ? "активации" : "деактивации";

            handleSuccess(`Операция ${actionType} выполнена успешно`);

        } catch (error) {
            handleApiError(error);
        }
    };

    const getDeleteButtonText = () => {
        if (currentItem.deletable === true) {
            return "Удалить выбранные";
        }

        if (currentItem.deletable === false) {
            const selectedRows = data.filter(row => selected.includes(row.id));
            const allInactive = selectedRows.every(row => row.isActive === false);
            return allInactive ? "Активировать выбранные" : "Деактивировать выбранные";
        }

        return "";
    };

    const handleEdit = () => {
        if (selected.length === 1) {
            navigate(`/admin/${entity}/edit`, { state: { id: selected[0] } });
        } else {
            setPopupMessage("Выберите ровно одну строку");
            setPopupVisible(true);
        }
    };

    const paginatedData = sortedData.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
    );

    const isColumnsArray = Array.isArray(columns) && columns.length > 0;
    const isFieldHeaderFormat = isColumnsArray && typeof columns[0] === 'object' && columns[0].field;

    return (
        <Paper>
            <Toolbar style={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="h6">{currentItem.title}</Typography>
                <div>
                    <NavLink to={"/admin/" + entity + "/add"}>
                        <Button
                            variant="contained"
                            color="secondary"
                        >
                            Добавить
                        </Button>
                    </NavLink>
                    <Button
                        variant="contained"
                        color="secondary"
                        onClick={handleEdit}
                        disabled={selected.length !== 1}
                        sx={{ marginLeft: 1 }}
                    >
                        Редактировать
                    </Button>
                    {currentItem.deletable !== null && (
                        <Button
                            variant="contained"
                            color="error"
                            onClick={handleDelete}
                            disabled={selected.length === 0}
                            sx={{ marginLeft: 1 }}
                        >
                            {getDeleteButtonText()}
                        </Button>
                    )}
                </div>
            </Toolbar>
            <TableContainer>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell padding="checkbox">
                                <Checkbox
                                    indeterminate={selected.length > 0 && selected.length < data.length}
                                    checked={data.length > 0 && selected.length === data.length}
                                    onChange={handleSelectAllClick}
                                />
                            </TableCell>
                            {columns.map((column) => {
                                const columnField = isFieldHeaderFormat ? column.field : column;
                                const columnHeader = isFieldHeaderFormat ? column.headerName : column;

                                return (
                                    <TableCell key={columnField}>
                                        <TableSortLabel
                                            active={orderBy === column}
                                            direction={orderBy === column ? order : "asc"}
                                            onClick={() => handleRequestSort(column)}
                                        >
                                            {columnHeader}
                                        </TableSortLabel>
                                    </TableCell>
                                );
                            })}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {paginatedData.map((row) => (
                            <TableRow
                                key={row.id}
                                hover
                                onClick={() => handleRowClick(row.id)}
                                role="checkbox"
                                aria-checked={isSelected(row.id)}
                                selected={isSelected(row.id)}
                            >
                                <TableCell padding="checkbox">
                                    <Checkbox checked={isSelected(row.id)} />
                                </TableCell>
                                {columns.map((column) => {
                                    const columnField = isFieldHeaderFormat ? column.field : column;

                                    const cellValue = row[columnField];
                                    return (
                                        <TableCell key={columnField}>
                                            {typeof cellValue === 'boolean'
                                                ? cellValue
                                                    ? 'Активен'
                                                    : 'Неактивен'
                                                : cellValue}
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
            <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={data.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                labelRowsPerPage="Строк на страницу:"
                labelDisplayedRows={({ from, to, count }) =>
                    `${from}–${to} из ${count}`
                }
            />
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
        </Paper>
    );
}

export default AdminTable;