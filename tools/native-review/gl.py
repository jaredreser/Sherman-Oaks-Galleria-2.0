"""Minimal native EGL/GLES 3 bindings for reproducible visual review.

This does not control a browser. It creates a software, surfaceless EGL pbuffer
with a real 24-bit depth attachment. Importing this module allocates no context;
use ``with GLContext(width, height)`` before issuing the exported GL calls.
"""
from __future__ import annotations

import ctypes as C
import ctypes.util
import os

# Keep QA reproducible on hosts that also expose a hardware GPU.
os.environ['LIBGL_ALWAYS_SOFTWARE'] = '1'
os.environ['EGL_PLATFORM'] = 'surfaceless'

U, I, F, B, P = C.c_uint, C.c_int, C.c_float, C.c_ubyte, C.c_void_p
_egl = C.CDLL(ctypes.util.find_library('EGL') or 'libEGL.so.1')
_gles = C.CDLL(ctypes.util.find_library('GLESv2') or 'libGLESv2.so.2')


def _bind(library, name, result, *arguments):
    function = getattr(library, name)
    function.restype = result
    function.argtypes = list(arguments)
    return function


eglGetProcAddress = _bind(_egl, 'eglGetProcAddress', P, C.c_char_p)
eglGetDisplay = _bind(_egl, 'eglGetDisplay', P, P)
eglInitialize = _bind(_egl, 'eglInitialize', U, P, P, P)
eglBindAPI = _bind(_egl, 'eglBindAPI', U, U)
eglChooseConfig = _bind(_egl, 'eglChooseConfig', U, P, P, P, I, P)
eglGetConfigAttrib = _bind(_egl, 'eglGetConfigAttrib', U, P, P, I, P)
eglCreatePbufferSurface = _bind(_egl, 'eglCreatePbufferSurface', P, P, P, P)
eglCreateContext = _bind(_egl, 'eglCreateContext', P, P, P, P, P)
eglMakeCurrent = _bind(_egl, 'eglMakeCurrent', U, P, P, P, P)
eglDestroySurface = _bind(_egl, 'eglDestroySurface', U, P, P)
eglDestroyContext = _bind(_egl, 'eglDestroyContext', U, P, P)
eglTerminate = _bind(_egl, 'eglTerminate', U, P)
eglGetError = _bind(_egl, 'eglGetError', U)

glGetString = _bind(_gles, 'glGetString', C.c_char_p, U)
glGetError = _bind(_gles, 'glGetError', U)
glGetIntegerv = _bind(_gles, 'glGetIntegerv', None, U, P)
glCreateShader = _bind(_gles, 'glCreateShader', U, U)
glShaderSource = _bind(_gles, 'glShaderSource', None, U, I, P, P)
glCompileShader = _bind(_gles, 'glCompileShader', None, U)
glGetShaderiv = _bind(_gles, 'glGetShaderiv', None, U, U, P)
glGetShaderInfoLog = _bind(_gles, 'glGetShaderInfoLog', None, U, I, P, P)
glDeleteShader = _bind(_gles, 'glDeleteShader', None, U)
glCreateProgram = _bind(_gles, 'glCreateProgram', U)
glAttachShader = _bind(_gles, 'glAttachShader', None, U, U)
glLinkProgram = _bind(_gles, 'glLinkProgram', None, U)
glGetProgramiv = _bind(_gles, 'glGetProgramiv', None, U, U, P)
glGetProgramInfoLog = _bind(_gles, 'glGetProgramInfoLog', None, U, I, P, P)
glDeleteProgram = _bind(_gles, 'glDeleteProgram', None, U)
glUseProgram = _bind(_gles, 'glUseProgram', None, U)
glGetUniformLocation = _bind(_gles, 'glGetUniformLocation', I, U, C.c_char_p)
glUniform1i = _bind(_gles, 'glUniform1i', None, I, I)
glUniform1f = _bind(_gles, 'glUniform1f', None, I, F)
glUniform2fv = _bind(_gles, 'glUniform2fv', None, I, I, P)
glUniform3fv = _bind(_gles, 'glUniform3fv', None, I, I, P)
glUniform4fv = _bind(_gles, 'glUniform4fv', None, I, I, P)
glUniformMatrix4fv = _bind(_gles, 'glUniformMatrix4fv', None, I, I, B, P)
glGenVertexArrays = _bind(_gles, 'glGenVertexArrays', None, I, P)
glBindVertexArray = _bind(_gles, 'glBindVertexArray', None, U)
glDeleteVertexArrays = _bind(_gles, 'glDeleteVertexArrays', None, I, P)
glGenBuffers = _bind(_gles, 'glGenBuffers', None, I, P)
glBindBuffer = _bind(_gles, 'glBindBuffer', None, U, U)
glBufferData = _bind(_gles, 'glBufferData', None, U, C.c_ssize_t, P, U)
glDeleteBuffers = _bind(_gles, 'glDeleteBuffers', None, I, P)
glEnableVertexAttribArray = _bind(_gles, 'glEnableVertexAttribArray', None, U)
glVertexAttribPointer = _bind(_gles, 'glVertexAttribPointer', None, U, I, U, B, I, P)
glGenTextures = _bind(_gles, 'glGenTextures', None, I, P)
glActiveTexture = _bind(_gles, 'glActiveTexture', None, U)
glBindTexture = _bind(_gles, 'glBindTexture', None, U, U)
glTexImage2D = _bind(_gles, 'glTexImage2D', None, U, I, I, I, I, I, U, U, P)
glTexParameteri = _bind(_gles, 'glTexParameteri', None, U, U, I)
glGenerateMipmap = _bind(_gles, 'glGenerateMipmap', None, U)
glDeleteTextures = _bind(_gles, 'glDeleteTextures', None, I, P)
glPixelStorei = _bind(_gles, 'glPixelStorei', None, U, I)
glEnable = _bind(_gles, 'glEnable', None, U)
glDisable = _bind(_gles, 'glDisable', None, U)
glCullFace = _bind(_gles, 'glCullFace', None, U)
glDepthFunc = _bind(_gles, 'glDepthFunc', None, U)
glDepthMask = _bind(_gles, 'glDepthMask', None, B)
glPolygonOffset = _bind(_gles, 'glPolygonOffset', None, F, F)
glBlendFunc = _bind(_gles, 'glBlendFunc', None, U, U)
glViewport = _bind(_gles, 'glViewport', None, I, I, I, I)
glClearColor = _bind(_gles, 'glClearColor', None, F, F, F, F)
glClear = _bind(_gles, 'glClear', None, U)
glDrawArrays = _bind(_gles, 'glDrawArrays', None, U, I, I)
glReadPixels = _bind(_gles, 'glReadPixels', None, I, I, I, I, U, U, P)
glFinish = _bind(_gles, 'glFinish', None)


def gen(function):
    """Return one object name from a glGen* function."""
    name = U()
    function(1, C.byref(name))
    return name.value


def check_gl(label='GLES operation'):
    error = glGetError()
    if error:
        raise RuntimeError(f'{label} failed: GLES error 0x{error:04x}')


def _shader(kind, source):
    shader = glCreateShader(kind)
    encoded = C.c_char_p(source.encode('utf-8'))
    glShaderSource(shader, 1, C.byref(encoded), None)
    glCompileShader(shader)
    success = I()
    glGetShaderiv(shader, 0x8B81, C.byref(success))  # GL_COMPILE_STATUS
    if not success.value:
        length = I()
        glGetShaderiv(shader, 0x8B84, C.byref(length))
        message = C.create_string_buffer(max(1, length.value))
        glGetShaderInfoLog(shader, len(message), None, message)
        glDeleteShader(shader)
        raise RuntimeError('GLSL compile failed:\n' + message.value.decode(errors='replace'))
    return shader


def prog(vertex, fragment):
    """Compile a GLES 3 shader pair and return its linked program."""
    shaders = [_shader(0x8B31, vertex), _shader(0x8B30, fragment)]
    program = glCreateProgram()
    for shader in shaders:
        glAttachShader(program, shader)
    glLinkProgram(program)
    success = I()
    glGetProgramiv(program, 0x8B82, C.byref(success))
    for shader in shaders:
        glDeleteShader(shader)
    if not success.value:
        length = I()
        glGetProgramiv(program, 0x8B84, C.byref(length))
        message = C.create_string_buffer(max(1, length.value))
        glGetProgramInfoLog(program, len(message), None, message)
        glDeleteProgram(program)
        raise RuntimeError('GLSL link failed:\n' + message.value.decode(errors='replace'))
    return program


class GLContext:
    """A surfaceless, software-rendered pbuffer with at least 24 depth bits."""

    def __init__(self, width=1920, height=1152):
        if not 1 <= width <= 8192 or not 1 <= height <= 8192:
            raise ValueError('Pbuffer dimensions must be in 1..8192')
        self.width, self.height = width, height
        self.display = self.surface = self.context = None
        get_platform = eglGetProcAddress(b'eglGetPlatformDisplayEXT')
        if get_platform:
            function = C.CFUNCTYPE(P, U, P, P)(get_platform)
            self.display = function(0x31DD, None, None)  # EGL_PLATFORM_SURFACELESS_MESA
        else:
            self.display = eglGetDisplay(None)
        major, minor = I(), I()
        if not self.display or not eglInitialize(self.display, C.byref(major), C.byref(minor)):
            raise RuntimeError(f'Cannot initialize surfaceless EGL: 0x{eglGetError():04x}')
        try:
            if not eglBindAPI(0x30A0):  # EGL_OPENGL_ES_API
                raise RuntimeError('Cannot select OpenGL ES')
            attributes = (I * 19)(
                0x3033, 0x0001,  # EGL_SURFACE_TYPE, EGL_PBUFFER_BIT
                0x3040, 0x0040,  # EGL_RENDERABLE_TYPE, EGL_OPENGL_ES3_BIT
                0x3024, 8, 0x3023, 8, 0x3022, 8, 0x3021, 8,
                0x3025, 24, 0x3026, 0, 0x3032, 0, 0x3038)
            config, count = P(), I()
            if not eglChooseConfig(self.display, attributes, C.byref(config), 1, C.byref(count)) or count.value < 1:
                raise RuntimeError('No EGL ES3 RGBA8/depth24 pbuffer configuration')
            depth = I()
            eglGetConfigAttrib(self.display, config, 0x3025, C.byref(depth))
            self.depth_bits = depth.value
            if self.depth_bits < 24:
                raise RuntimeError(f'Insufficient depth precision: {self.depth_bits}')
            pbuffer = (I * 5)(0x3057, width, 0x3056, height, 0x3038)
            self.surface = eglCreatePbufferSurface(self.display, config, pbuffer)
            context = (I * 3)(0x3098, 3, 0x3038)
            self.context = eglCreateContext(self.display, config, None, context)
            if not self.surface or not self.context or not eglMakeCurrent(self.display, self.surface, self.surface, self.context):
                raise RuntimeError(f'Cannot create/make-current EGL pbuffer: 0x{eglGetError():04x}')
            self.renderer = glGetString(0x1F01).decode()
            self.version = glGetString(0x1F02).decode()
            actual_depth = I()
            glGetIntegerv(0x0D56, C.byref(actual_depth))  # GL_DEPTH_BITS
            self.depth_bits = actual_depth.value
            if self.depth_bits < 24:
                raise RuntimeError(f'Actual framebuffer depth precision is insufficient: {self.depth_bits}')
            if not any(name in self.renderer.lower() for name in ['llvmpipe', 'softpipe', 'software']):
                raise RuntimeError('Expected a software renderer, got ' + self.renderer)
            check_gl('Context initialization')
        except Exception:
            self.close()
            raise

    def close(self):
        if self.display:
            eglMakeCurrent(self.display, None, None, None)
            if self.context:
                eglDestroyContext(self.display, self.context)
            if self.surface:
                eglDestroySurface(self.display, self.surface)
            eglTerminate(self.display)
        self.context = self.surface = self.display = None

    def __enter__(self):
        return self

    def __exit__(self, *_):
        self.close()
