import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { CButton, CCard, CCardBody, CCardGroup, CCol, CContainer, CForm, CFormInput, CInputGroup, CInputGroupText, CRow } from '@coreui/react';
import CIcon from '@coreui/icons-react';
import { cilLockLocked, cilUser } from '@coreui/icons';
import { UseForm } from '../../components/hook/UseForm';
import { RedCAlert } from '../../components/elems/RedCAlert';
import { useDispatch } from 'react-redux';
import { loginThunk } from '../../services/utils/token/state';

export const Login = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { formData, onChange } = UseForm();
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    async function onLogin(e) {
        e.preventDefault();
        setBusy(true);
        setError('');

        // после успеха ведём на «/» сами: guard'ы теперь лоадеры
        // (navigate/guards.js) и за redux-состоянием не следят
        const action = await dispatch(loginThunk(formData));
        if (action.meta.requestStatus === 'fulfilled') {
            navigate('/', { replace: true });
        } else {
            // 401 бэкенда — {"message": "Invalid credentials"}; TypeError — сеть/рестарт сервиса
            const { name, message } = action.error || {};
            setError(
                message === 'Invalid credentials'
                    ? 'Неверный логин или пароль'
                    : name === 'TypeError' || !message
                      ? 'Сервис недоступен, попробуйте ещё раз позже'
                      : message
            );
        }
        setBusy(false);
    }
    return (
        <div className="bg-body-tertiary min-vh-100 d-flex flex-row align-items-center">
            <CContainer>
                <CRow className="justify-content-center">
                    <CCol md={8}>
                        <CCardGroup>
                            <CCard className="p-4">
                                <CCardBody>
                                    <CForm onSubmit={onLogin}>
                                        <h1>Login</h1>
                                        <p className="text-body-secondary">Sign In to your account</p>
                                        <CInputGroup className="mb-3">
                                            <CInputGroupText>
                                                <CIcon icon={cilUser} />
                                            </CInputGroupText>
                                            <CFormInput
                                                placeholder="Username"
                                                autoComplete="username"
                                                onChange={onChange}
                                                value={formData.username || ''}
                                                name={'username'}
                                            />
                                        </CInputGroup>
                                        <CInputGroup className="mb-4">
                                            <CInputGroupText>
                                                <CIcon icon={cilLockLocked} />
                                            </CInputGroupText>
                                            <CFormInput
                                                type="password"
                                                placeholder="Password"
                                                autoComplete="current-password"
                                                onChange={onChange}
                                                value={formData.password || ''}
                                                name={'password'}
                                            />
                                        </CInputGroup>
                                        <RedCAlert title={error} className="mb-4 py-2" />
                                        <CRow>
                                            <CCol xs={6}>
                                                <CButton color="primary" className="px-4" type="submit" disabled={busy}>
                                                    {busy ? 'Вхожу…' : 'Login'}
                                                </CButton>
                                            </CCol>
                                            <CCol xs={6} className="text-right">
                                                <CButton color="link" className="px-0">
                                                    Forgot password?
                                                </CButton>
                                            </CCol>
                                        </CRow>
                                    </CForm>
                                </CCardBody>
                            </CCard>
                            <CCard className="text-white bg-primary py-5" style={{ width: '44%' }}>
                                <CCardBody className="text-center">
                                    <div>
                                        <h2>Sign up</h2>
                                        <p>
                                            Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor incididunt ut labore et
                                            dolore magna aliqua.
                                        </p>
                                        <Link to="/register">
                                            <CButton color="primary" className="mt-3" active tabIndex={-1}>
                                                Register Now!
                                            </CButton>
                                        </Link>
                                    </div>
                                </CCardBody>
                            </CCard>
                        </CCardGroup>
                    </CCol>
                </CRow>
            </CContainer>
        </div>
    );
};
