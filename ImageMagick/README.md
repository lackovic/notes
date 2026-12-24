# ImageMagick

ImageMagick is a free, open-source command-line tool and library for creating, editing, converting, and composing bitmap images. It supports over 200 image formats and can be used for tasks like resizing, cropping, format conversion, and batch processing.

## Installation

On Windows:

```powershell
winget install -h --id ImageMagick.ImageMagick
``` 

## Convert HEIC files to JPG

Convert one file:

```powershell
magick input.heic output.jpg
```

Convert all HEIC files in the current directory:

```powershell
magick mogrify -format jpg *.heic
``` 

## Convert scanned images to PDF

Combine all PNG images in the current directory into a PDF:

```powershell
magick *.png output.pdf
```
