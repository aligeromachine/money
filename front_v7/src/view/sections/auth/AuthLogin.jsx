import PropTypes from 'prop-types';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

// react-bootstrap
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import InputGroup from 'react-bootstrap/InputGroup';
import Stack from 'react-bootstrap/Stack';

// third-party
import { useForm } from 'react-hook-form';

// project-imports
import MainCard from 'view/components/MainCard';
import { passwordSchema } from 'libs/validationSchema';

// store
import { loginThunk } from 'service/utils/token/thunk';
import { authApi } from 'service/utils/token/fasade';

// ==============================|| AUTH LOGIN FORM ||============================== //

export default function AuthLoginForm({ link }) {
    const [showPassword, setShowPassword] = useState(false);
    const togglePasswordVisibility = () => setShowPassword(v => !v);

    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        reset,
        setError,
        formState: { errors },
    } = useForm({
        defaultValues: { username: '', password: '' },
        mode: 'onBlur', // валидация при потере фокуса
    });

    const onSubmit = async data => {
        // 1. dispatch thunk
        const result = await authApi.login(data);
        // 2. Обработка результата
        if (loginThunk.fulfilled.match(result)) {
            reset();
            navigate('/', { replace: true });
            return;
        }
        // 3. Ошибка сервера — вешаем на поле
        setError('root', { message: result.payload || 'Не удалось войти' });
    };

    return (
        <MainCard className="mb-0">
            <Form onSubmit={handleSubmit(onSubmit)}>
                <h4 className={`text-center f-w-500 mt-4 mb-3`}>Login</h4>
                <Form.Group className="mb-3">
                    <Form.Control placeholder="User Name" {...register('username')} />
                    <Form.Control.Feedback type="invalid">{errors.username?.message}</Form.Control.Feedback>
                </Form.Group>
                <Form.Group className="mb-3" controlId="formPassword">
                    <InputGroup>
                        <Form.Control
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Password"
                            {...register('password', passwordSchema)}
                            isInvalid={!!errors.password}
                        />
                        <Button onClick={togglePasswordVisibility}>
                            {showPassword ? <i className="ti ti-eye" /> : <i className="ti ti-eye-off" />}
                        </Button>
                        <Form.Control.Feedback type="invalid">{errors.password?.message}</Form.Control.Feedback>
                    </InputGroup>
                </Form.Group>

                {/* Ошибка сервера, привязанная к форме */}
                {errors.root && <div className="alert alert-danger py-2 mb-3">{errors.root.message}</div>}

                <div className="text-center mt-4">
                    <Button type="submit" className="shadow px-sm-4">
                        Login
                    </Button>
                </div>
                <Stack direction="horizontal" className="justify-content-between align-items-end mt-4">
                    <Link to={link} className="link-primary">
                        Create Account
                    </Link>
                </Stack>
            </Form>
        </MainCard>
    );
}

AuthLoginForm.propTypes = {
    className: PropTypes.string,
    link: PropTypes.string,
};
