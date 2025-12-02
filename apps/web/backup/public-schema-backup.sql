--
-- PostgreSQL database dump
--

\restrict 1q6knfz3NI7itP2PRXWbcTG4SRhfCJhXyaEvWo6rkhT4akpIB68aDAhHB9aa4aJ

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
-- Name: public; Type: SCHEMA; Schema: -; Owner: pg_database_owner
--

CREATE SCHEMA public;


ALTER SCHEMA public OWNER TO pg_database_owner;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: pg_database_owner
--

COMMENT ON SCHEMA public IS 'standard public schema';


--
-- Name: admin_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.admin_status AS ENUM (
    'active',
    'disabled'
);


ALTER TYPE public.admin_status OWNER TO postgres;

--
-- Name: dict_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.dict_status AS ENUM (
    'active',
    'disabled'
);


ALTER TYPE public.dict_status OWNER TO postgres;

--
-- Name: menu_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.menu_type AS ENUM (
    'directory',
    'menu',
    'button'
);


ALTER TYPE public.menu_type OWNER TO postgres;

--
-- Name: role_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.role_status AS ENUM (
    'active',
    'disabled'
);


ALTER TYPE public.role_status OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: admin-session; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."admin-session" (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    session_token character varying(255) NOT NULL,
    expires_at timestamp with time zone DEFAULT (now() + '7 days'::interval) NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    last_ip character varying(64),
    last_user_agent text
);


ALTER TABLE public."admin-session" OWNER TO postgres;

--
-- Name: admin-users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."admin-users" (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    email character varying(255) NOT NULL,
    password_hash text NOT NULL,
    name character varying(255) NOT NULL,
    dept character varying(255),
    mobile character varying(32),
    status public.admin_status DEFAULT 'active'::public.admin_status NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    role_id uuid NOT NULL
);


ALTER TABLE public."admin-users" OWNER TO postgres;

--
-- Name: admin_dict; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.admin_dict (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    type character varying(128) NOT NULL,
    code character varying(128) NOT NULL,
    label character varying(255) NOT NULL,
    status public.dict_status DEFAULT 'active'::public.dict_status NOT NULL,
    "order" integer DEFAULT 1 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.admin_dict OWNER TO postgres;

--
-- Name: admin_menus; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.admin_menus (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    parent_id uuid,
    name character varying(255) NOT NULL,
    key character varying(255) NOT NULL,
    path character varying(255),
    icon character varying(128),
    permission character varying(255),
    type public.menu_type DEFAULT 'menu'::public.menu_type NOT NULL,
    "order" integer DEFAULT 1 NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    dict_id uuid NOT NULL
);


ALTER TABLE public.admin_menus OWNER TO postgres;

--
-- Name: admin_roles; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.admin_roles (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(255) NOT NULL,
    key character varying(255) NOT NULL,
    scope character varying(255),
    "order" integer DEFAULT 1 NOT NULL,
    status public.role_status DEFAULT 'active'::public.role_status NOT NULL,
    is_system boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.admin_roles OWNER TO postgres;

--
-- Name: admin-session admin-session_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."admin-session"
    ADD CONSTRAINT "admin-session_pkey" PRIMARY KEY (id);


--
-- Name: admin-session admin-session_session_token_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."admin-session"
    ADD CONSTRAINT "admin-session_session_token_unique" UNIQUE (session_token);


--
-- Name: admin-users admin-users_email_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."admin-users"
    ADD CONSTRAINT "admin-users_email_unique" UNIQUE (email);


--
-- Name: admin-users admin-users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."admin-users"
    ADD CONSTRAINT "admin-users_pkey" PRIMARY KEY (id);


--
-- Name: admin_dict admin_dictionaries_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_dict
    ADD CONSTRAINT admin_dictionaries_pkey PRIMARY KEY (id);


--
-- Name: admin_menus admin_menus_key_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_menus
    ADD CONSTRAINT admin_menus_key_unique UNIQUE (key);


--
-- Name: admin_menus admin_menus_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_menus
    ADD CONSTRAINT admin_menus_pkey PRIMARY KEY (id);


--
-- Name: admin_roles admin_roles_key_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_roles
    ADD CONSTRAINT admin_roles_key_unique UNIQUE (key);


--
-- Name: admin_roles admin_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_roles
    ADD CONSTRAINT admin_roles_pkey PRIMARY KEY (id);


--
-- Name: admin-session admin_session_token_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."admin-session"
    ADD CONSTRAINT admin_session_token_unique UNIQUE (session_token);


--
-- Name: admin_dictionaries_type_code_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX admin_dictionaries_type_code_idx ON public.admin_dict USING btree (type, code);


--
-- Name: admin-session admin-session_user_id_admin-users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."admin-session"
    ADD CONSTRAINT "admin-session_user_id_admin-users_id_fk" FOREIGN KEY (user_id) REFERENCES public."admin-users"(id) ON DELETE CASCADE;


--
-- Name: admin-users admin-users_role_id_admin_roles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."admin-users"
    ADD CONSTRAINT "admin-users_role_id_admin_roles_id_fk" FOREIGN KEY (role_id) REFERENCES public.admin_roles(id) ON DELETE RESTRICT;


--
-- Name: admin_menus admin_menus_dict_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_menus
    ADD CONSTRAINT admin_menus_dict_id_fkey FOREIGN KEY (dict_id) REFERENCES public.admin_dict(id) ON DELETE RESTRICT;


--
-- Name: admin_menus admin_menus_parent_id_admin_menus_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.admin_menus
    ADD CONSTRAINT admin_menus_parent_id_admin_menus_id_fk FOREIGN KEY (parent_id) REFERENCES public.admin_menus(id) ON DELETE CASCADE;


--
-- Name: admin-session; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public."admin-session" ENABLE ROW LEVEL SECURITY;

--
-- Name: admin-users; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public."admin-users" ENABLE ROW LEVEL SECURITY;

--
-- Name: admin_dict; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.admin_dict ENABLE ROW LEVEL SECURITY;

--
-- Name: admin_menus; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.admin_menus ENABLE ROW LEVEL SECURITY;

--
-- Name: admin_roles; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.admin_roles ENABLE ROW LEVEL SECURITY;

--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: pg_database_owner
--

GRANT USAGE ON SCHEMA public TO postgres;
GRANT USAGE ON SCHEMA public TO anon;
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO service_role;


--
-- Name: TABLE "admin-session"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."admin-session" TO anon;
GRANT ALL ON TABLE public."admin-session" TO authenticated;
GRANT ALL ON TABLE public."admin-session" TO service_role;


--
-- Name: TABLE "admin-users"; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public."admin-users" TO anon;
GRANT ALL ON TABLE public."admin-users" TO authenticated;
GRANT ALL ON TABLE public."admin-users" TO service_role;


--
-- Name: TABLE admin_dict; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.admin_dict TO anon;
GRANT ALL ON TABLE public.admin_dict TO authenticated;
GRANT ALL ON TABLE public.admin_dict TO service_role;


--
-- Name: TABLE admin_menus; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.admin_menus TO anon;
GRANT ALL ON TABLE public.admin_menus TO authenticated;
GRANT ALL ON TABLE public.admin_menus TO service_role;


--
-- Name: TABLE admin_roles; Type: ACL; Schema: public; Owner: postgres
--

GRANT ALL ON TABLE public.admin_roles TO anon;
GRANT ALL ON TABLE public.admin_roles TO authenticated;
GRANT ALL ON TABLE public.admin_roles TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR FUNCTIONS; Type: DEFAULT ACL; Schema: public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON FUNCTIONS TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: supabase_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO postgres;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO authenticated;
ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin IN SCHEMA public GRANT ALL ON TABLES TO service_role;


--
-- PostgreSQL database dump complete
--

\unrestrict 1q6knfz3NI7itP2PRXWbcTG4SRhfCJhXyaEvWo6rkhT4akpIB68aDAhHB9aa4aJ

