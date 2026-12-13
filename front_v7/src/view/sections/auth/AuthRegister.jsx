import PropTypes from 'prop-types';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';

// react-bootstrap
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import Image from 'react-bootstrap/Image';
import InputGroup from 'react-bootstrap/InputGroup';
import Stack from 'react-bootstrap/Stack';

// third-party
import { useForm } from 'react-hook-form';

// project-imports
import MainCard from 'view/components/MainCard';
import { confirmPasswordSchema, emailSchema, firstNameSchema, passwordSchema } from 'libs/validationSchema';

// assets
import DarkLogo from 'assets/images/logo-dark.svg';

// store
import { registerThunk } from 'service/utils/token/thunk';
import { authApi } from 'service/utils/token/fasade';

// ==============================|| AUTH REGISTER FORM ||============================== //

export default function AuthRegisterForm({ className, link }) {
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
        defaultValues: {
            username: '',
            email: '',
            password: '',
            confirmPassword: '',
        },
        mode: 'onBlur',
    });

    const onSubmit = async data => {
        // Отдельно от бэкенда — просто на всякий случай,
        // основную проверку делает validate в register('confirmPassword')
        if (data.password !== data.confirmPassword) {
            setError('confirmPassword', {
                type: 'manual',
                message: 'Пароли не совпадают',
            });
            return;
        }

        // Убираем confirmPassword — бэкенду он не нужен
        const { confirmPassword, ...payload } = data;

        const result = await authApi.register(payload);

        if (!result.payload) {
            // Ошибка от сервера — на форму
            setError('root', { type: 'server', message: 'Не удалось зарегистрироваться' });
            return;
        }
        if (registerThunk.fulfilled.match(result)) {
            reset();

            // Если только создал — на /login.
            if (result.payload) {
                navigate('/login', { replace: true });
            }
            return;
        }
    };

    return (
        <MainCard className="mb-0">
            <div className="text-center">
                <a>
                    <Image src={DarkLogo} alt="img" />
                </a>
            </div>
            <Form onSubmit={handleSubmit(onSubmit)}>
                <h4 className={`text-center f-w-500 mt-4 mb-3 ${className}`}>Sign up</h4>
                <Form.Group className="mb-3" controlId="formFirstName">
                    <Form.Control
                        type="text"
                        placeholder="User Name"
                        {...register('username', firstNameSchema)}
                        isInvalid={!!errors.username}
                        className={className && 'bg-transparent border-white text-white border-opacity-25 '}
                    />
                    <Form.Control.Feedback type="invalid">{errors.username?.message}</Form.Control.Feedback>
                </Form.Group>
                <Form.Group className="mb-3" controlId="formEmail">
                    <Form.Control
                        type="email"
                        placeholder="Email Address"
                        {...register('email', emailSchema)}
                        isInvalid={!!errors.email}
                        className={className && 'bg-transparent border-white text-white border-opacity-25 '}
                    />
                    <Form.Control.Feedback type="invalid">{errors.email?.message}</Form.Control.Feedback>
                </Form.Group>
                <Form.Group className="mb-3" controlId="formPassword">
                    <InputGroup>
                        <Form.Control
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Password"
                            {...register('password', passwordSchema)}
                            isInvalid={!!errors.password}
                            className={className && 'bg-transparent border-white text-white border-opacity-25 '}
                        />
                        <Button onClick={togglePasswordVisibility}>
                            {showPassword ? <i className="ti ti-eye" /> : <i className="ti ti-eye-off" />}
                        </Button>
                        <Form.Control.Feedback type="invalid">{errors.password?.message}</Form.Control.Feedback>
                    </InputGroup>
                </Form.Group>
                <Form.Group className="mb-3" controlId="formConfirmPassword">
                    <Form.Control
                        type="password"
                        placeholder="Confirm Password"
                        {...register('confirmPassword', confirmPasswordSchema)}
                        isInvalid={!!errors.confirmPassword}
                        className={className && 'bg-transparent border-white text-white border-opacity-25 '}
                    />
                    <Form.Control.Feedback type="invalid">{errors.confirmPassword?.message}</Form.Control.Feedback>
                </Form.Group>
                {errors.root && <div className="alert alert-danger py-2 mb-3">{errors.root.message}</div>}
                <div className="text-center mt-4">
                    <Button type="submit" className="shadow px-sm-4">
                        Sign up
                    </Button>
                </div>
                <Stack direction="horizontal" className="justify-content-between align-items-end mt-4">
                    <Link to={link} className="link-primary">
                        Login
                    </Link>
                </Stack>
            </Form>
        </MainCard>
    );
}

AuthRegisterForm.propTypes = {
    className: PropTypes.string,
    link: PropTypes.string,
};
