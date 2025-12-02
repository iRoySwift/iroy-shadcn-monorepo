--
-- PostgreSQL database dump
--

\restrict h7fYfGZKQFGeCgMwZneSg056pHbxsqMM1edMfAufbLcad1AyGsIN4amXEiE2gAe

-- Dumped from database version 17.6
-- Dumped by pg_dump version 18.1

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: admin_roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.admin_roles (id, name, key, scope, "order", status, is_system, created_at, updated_at) VALUES ('69804f32-36ad-433e-91c5-9dad11feae1c', '系统管理员', 'system_admin', '全部数据', 1, 'active', true, '2025-11-30 11:28:08.676714+00', '2025-11-30 11:28:08.676714+00');
INSERT INTO public.admin_roles (id, name, key, scope, "order", status, is_system, created_at, updated_at) VALUES ('0ff371c6-a52c-47e1-b3b1-145f2b3e5496', '普通管理员', 'admin', '本部门', 2, 'active', false, '2025-11-30 11:28:08.936133+00', '2025-11-30 11:28:08.936133+00');
INSERT INTO public.admin_roles (id, name, key, scope, "order", status, is_system, created_at, updated_at) VALUES ('ef25c159-89e3-4ac5-bd8c-8b58f04c7931', '普通用户', 'common', '本人', 3, 'active', false, '2025-12-01 01:49:09.172482+00', '2025-12-01 01:49:09.172482+00');
INSERT INTO public.admin_roles (id, name, key, scope, "order", status, is_system, created_at, updated_at) VALUES ('86495fdd-1a2f-4a31-9483-c6ac9e2206ad', '普通用户', 'user', '本人', 3, 'active', false, '2025-12-01 01:50:01.193218+00', '2025-12-01 01:50:01.193218+00');


--
-- Data for Name: admin-users; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public."admin-users" (id, email, password_hash, name, dept, mobile, status, created_at, updated_at, role_id) VALUES ('014f146c-4304-4ed3-ad37-9344a095b0d9', 'admin@example.com', '$2b$10$vGznFVVstFfX8qe34T5.seuPzdoacqQl1WMP0HYbO5Z/JJ7tTiD4W', 'Roy Swift', '技术中心', '17602518169', 'active', '2025-11-30 11:29:30.864392+00', '2025-11-30 11:29:30.864392+00', '69804f32-36ad-433e-91c5-9dad11feae1c');


--
-- Data for Name: admin-session; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public."admin-session" (id, user_id, session_token, expires_at, created_at, last_ip, last_user_agent) VALUES ('d0390ebf-de4b-409f-96c0-2ce24bfebe33', '014f146c-4304-4ed3-ad37-9344a095b0d9', 'eadf17fc-0bfb-45a7-a45e-5e2510d7b8a1', '2025-12-08 11:42:13.092+00', '2025-12-01 06:13:23.225854+00', NULL, NULL);
INSERT INTO public."admin-session" (id, user_id, session_token, expires_at, created_at, last_ip, last_user_agent) VALUES ('46efb3f0-bf53-42ba-b2ce-0fcc140dce62', '014f146c-4304-4ed3-ad37-9344a095b0d9', '0d874d5c-e47f-4b7a-a483-f9c093651ee9', '2025-12-08 06:10:33.253+00', '2025-12-01 02:51:04.19314+00', NULL, NULL);
INSERT INTO public."admin-session" (id, user_id, session_token, expires_at, created_at, last_ip, last_user_agent) VALUES ('65f87005-b618-4e19-8bd5-e37c3e221efa', '014f146c-4304-4ed3-ad37-9344a095b0d9', '53fd686f-aeb7-4987-8a53-9571d3ece2dd', '2025-12-08 02:32:49.739+00', '2025-11-30 11:29:31.73795+00', NULL, NULL);
INSERT INTO public."admin-session" (id, user_id, session_token, expires_at, created_at, last_ip, last_user_agent) VALUES ('2039a5ad-3974-4c51-ab2e-3abaaea9dcc5', '014f146c-4304-4ed3-ad37-9344a095b0d9', '469b5580-1ab1-4d89-bdda-160e8f012e21', '2025-12-09 03:49:49.948+00', '2025-12-01 11:51:54.039681+00', NULL, NULL);


--
-- Data for Name: admin_dict; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.admin_dict (id, type, code, label, status, "order", created_at, updated_at) VALUES ('09d192a4-6318-4ef8-8431-e977160ae46c', 'sys_menu_visible', 'false', '否', 'active', 2, '2025-12-01 08:06:15.748186+00', '2025-12-01 08:06:15.748186+00');
INSERT INTO public.admin_dict (id, type, code, label, status, "order", created_at, updated_at) VALUES ('5cefd9ba-68d1-40bc-8927-d2126254bbd2', 'sys_menu_visible', 'true', '是', 'active', 1, '2025-12-01 08:06:15.748186+00', '2025-12-01 08:06:15.748186+00');


--
-- Data for Name: admin_menus; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public.admin_menus (id, parent_id, name, key, path, icon, permission, type, "order", created_at, updated_at, dict_id) VALUES ('fe53d4e0-925a-4256-ac51-dfc82ee4b776', NULL, '系统管理', 'system', '/system', 'SquareTerminal', 'system:root', 'directory', 2, '2025-12-01 02:25:41.042975+00', '2025-12-01 02:25:41.042975+00', '5cefd9ba-68d1-40bc-8927-d2126254bbd2');
INSERT INTO public.admin_menus (id, parent_id, name, key, path, icon, permission, type, "order", created_at, updated_at, dict_id) VALUES ('d3e31d57-7aa1-46c5-b757-2719fbbba2d6', 'fe53d4e0-925a-4256-ac51-dfc82ee4b776', '用户管理', 'system-user', '/system/user', NULL, 'system:user:list', 'menu', 1, '2025-12-01 02:25:41.208446+00', '2025-12-01 02:25:41.208446+00', '5cefd9ba-68d1-40bc-8927-d2126254bbd2');
INSERT INTO public.admin_menus (id, parent_id, name, key, path, icon, permission, type, "order", created_at, updated_at, dict_id) VALUES ('5ef85e8c-9baa-4469-951e-42b51e9b19c5', 'fe53d4e0-925a-4256-ac51-dfc82ee4b776', '角色管理', 'system-role', '/system/role', NULL, 'system:role:list', 'menu', 2, '2025-12-01 02:25:41.382808+00', '2025-12-01 02:25:41.382808+00', '5cefd9ba-68d1-40bc-8927-d2126254bbd2');
INSERT INTO public.admin_menus (id, parent_id, name, key, path, icon, permission, type, "order", created_at, updated_at, dict_id) VALUES ('bea2a8e5-e63e-4690-af81-db4794a8ee01', 'fe53d4e0-925a-4256-ac51-dfc82ee4b776', '菜单管理', 'system-menu', '/system/menu', NULL, 'system:menu:list', 'menu', 3, '2025-12-01 02:25:41.540584+00', '2025-12-01 02:25:41.540584+00', '5cefd9ba-68d1-40bc-8927-d2126254bbd2');
INSERT INTO public.admin_menus (id, parent_id, name, key, path, icon, permission, type, "order", created_at, updated_at, dict_id) VALUES ('5f53b60c-34f7-48ba-bd75-764c0e90fbc3', 'fe53d4e0-925a-4256-ac51-dfc82ee4b776', '部门管理', 'system-dept', '/system/dept', NULL, 'system:dept:list', 'menu', 4, '2025-12-01 02:25:41.702442+00', '2025-12-01 02:25:41.702442+00', '5cefd9ba-68d1-40bc-8927-d2126254bbd2');
INSERT INTO public.admin_menus (id, parent_id, name, key, path, icon, permission, type, "order", created_at, updated_at, dict_id) VALUES ('72681b06-3a1e-4339-ab76-6086ba4f9ccf', 'fe53d4e0-925a-4256-ac51-dfc82ee4b776', '岗位管理', 'system-post', '/system/post', NULL, 'system:post:list', 'menu', 5, '2025-12-01 02:25:41.858755+00', '2025-12-01 02:25:41.858755+00', '5cefd9ba-68d1-40bc-8927-d2126254bbd2');
INSERT INTO public.admin_menus (id, parent_id, name, key, path, icon, permission, type, "order", created_at, updated_at, dict_id) VALUES ('fa8cd6d9-d8c3-4bca-a23a-f3ed18b53794', 'fe53d4e0-925a-4256-ac51-dfc82ee4b776', '字典管理', 'system-dict', '/system/dict', NULL, 'system:dict:list', 'menu', 6, '2025-12-01 02:25:42.060819+00', '2025-12-01 02:25:42.060819+00', '5cefd9ba-68d1-40bc-8927-d2126254bbd2');
INSERT INTO public.admin_menus (id, parent_id, name, key, path, icon, permission, type, "order", created_at, updated_at, dict_id) VALUES ('0928783e-73e3-46b0-b055-2f644aac430a', 'fe53d4e0-925a-4256-ac51-dfc82ee4b776', '参数设置', 'system-config', '/system/config', NULL, 'system:config:list', 'menu', 7, '2025-12-01 02:25:42.212665+00', '2025-12-01 02:25:42.212665+00', '5cefd9ba-68d1-40bc-8927-d2126254bbd2');
INSERT INTO public.admin_menus (id, parent_id, name, key, path, icon, permission, type, "order", created_at, updated_at, dict_id) VALUES ('a8e09e8b-bd00-4944-969c-0dd0227396a5', 'fe53d4e0-925a-4256-ac51-dfc82ee4b776', '通知公告', 'system-notice', '/system/notice', NULL, 'system:notice:list', 'menu', 8, '2025-12-01 02:25:42.378794+00', '2025-12-01 02:25:42.378794+00', '5cefd9ba-68d1-40bc-8927-d2126254bbd2');
INSERT INTO public.admin_menus (id, parent_id, name, key, path, icon, permission, type, "order", created_at, updated_at, dict_id) VALUES ('ac5175b8-8969-47d0-be3c-d511df218ef5', 'a8e09e8b-bd00-4944-969c-0dd0227396a5', '新增公告', 'system-notice-create', NULL, NULL, 'system:notice:create', 'button', 1, '2025-12-01 02:25:42.562793+00', '2025-12-01 02:25:42.562793+00', '09d192a4-6318-4ef8-8431-e977160ae46c');
INSERT INTO public.admin_menus (id, parent_id, name, key, path, icon, permission, type, "order", created_at, updated_at, dict_id) VALUES ('cb748a87-121c-4452-982a-c9296baf88c7', NULL, '系统监控', 'monitor', '/monitor', 'SquareTerminal', 'monitor:root', 'directory', 3, '2025-12-01 02:25:42.737683+00', '2025-12-01 02:25:42.737683+00', '5cefd9ba-68d1-40bc-8927-d2126254bbd2');
INSERT INTO public.admin_menus (id, parent_id, name, key, path, icon, permission, type, "order", created_at, updated_at, dict_id) VALUES ('02e164b2-b5f3-4ddf-ad4c-adb5c538d659', 'cb748a87-121c-4452-982a-c9296baf88c7', '日志管理', 'monitor-log', '/monitor/log', NULL, 'monitor:log:list', 'directory', 1, '2025-12-01 02:25:42.888151+00', '2025-12-01 02:25:42.888151+00', '5cefd9ba-68d1-40bc-8927-d2126254bbd2');
INSERT INTO public.admin_menus (id, parent_id, name, key, path, icon, permission, type, "order", created_at, updated_at, dict_id) VALUES ('c29a2627-2831-4e01-977e-11a12d7f837f', '02e164b2-b5f3-4ddf-ad4c-adb5c538d659', '操作日志', 'monitor-operlog', '/monitor/operlog', NULL, 'monitor:operlog:list', 'menu', 1, '2025-12-01 02:25:43.048311+00', '2025-12-01 02:25:43.048311+00', '5cefd9ba-68d1-40bc-8927-d2126254bbd2');
INSERT INTO public.admin_menus (id, parent_id, name, key, path, icon, permission, type, "order", created_at, updated_at, dict_id) VALUES ('04a16827-2c39-4510-a78e-5c42e5e565d4', '02e164b2-b5f3-4ddf-ad4c-adb5c538d659', '登录日志', 'monitor-loginlog', '/monitor/loginlog', NULL, 'monitor:loginlog:list', 'menu', 2, '2025-12-01 02:25:43.218136+00', '2025-12-01 02:25:43.218136+00', '5cefd9ba-68d1-40bc-8927-d2126254bbd2');
INSERT INTO public.admin_menus (id, parent_id, name, key, path, icon, permission, type, "order", created_at, updated_at, dict_id) VALUES ('5492b944-c6b9-4ddf-90fd-501cd651ed84', NULL, '首页', 'dashboard', '/', 'BookOpen', 'dashboard:view', 'menu', 1, '2025-12-01 02:25:40.878341+00', '2025-12-01 02:55:04.899+00', '5cefd9ba-68d1-40bc-8927-d2126254bbd2');


--
-- PostgreSQL database dump complete
--

\unrestrict h7fYfGZKQFGeCgMwZneSg056pHbxsqMM1edMfAufbLcad1AyGsIN4amXEiE2gAe

