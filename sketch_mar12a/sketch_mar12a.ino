#include <FastLED.h>
#include <FastLED_NeoMatrix.h>
#include <Adafruit_GFX.h>

#define DATA_PIN 5
#define WIDTH 16
#define HEIGHT 16
#define NUM_LEDS WIDTH*HEIGHT

CRGB leds[NUM_LEDS];

FastLED_NeoMatrix matrix = FastLED_NeoMatrix(
  leds,
  WIDTH,
  HEIGHT,
  NEO_MATRIX_TOP + NEO_MATRIX_LEFT +
  NEO_MATRIX_ROWS + NEO_MATRIX_ZIGZAG
);

char text[100] = "HELLO";

int r = 255;
int g = 0;
int b = 0;

int scrollSpeed = 70;
int brightness = 40;

int x;
int y;

char buffer[128];
byte bufferIndex = 0;

void parseCommand(char *cmd){

  if(strncmp(cmd,"TEXT:",5)==0){

    strncpy(text, cmd+5, sizeof(text));
    x = matrix.width();

  }

  else if(strncmp(cmd,"COLOR:",6)==0){

    sscanf(cmd+6,"%d,%d,%d",&r,&g,&b);

    matrix.setTextColor(matrix.Color(r,g,b));

  }

  else if(strncmp(cmd,"SPEED:",6)==0){

    scrollSpeed = atoi(cmd+6);

  }

  else if(strncmp(cmd,"BRIGHT:",7)==0){

    brightness = atoi(cmd+7);

    FastLED.setBrightness(brightness);
    matrix.setBrightness(brightness);

  }

}

void setup(){

  Serial.begin(115200);

  FastLED.addLeds<WS2812, DATA_PIN, GRB>(leds, NUM_LEDS);
  FastLED.setBrightness(brightness);

  matrix.begin();
  matrix.setTextWrap(false);
  matrix.setTextColor(matrix.Color(r,g,b));

  x = matrix.width();
  y = (matrix.height()-8)/2;

}

void loop(){

  while(Serial.available()){

    char c = Serial.read();

    if(c=='\n'){

      buffer[bufferIndex]='\0';

      parseCommand(buffer);

      bufferIndex=0;

    }
    else{

      if(bufferIndex < sizeof(buffer)-1){
        buffer[bufferIndex++] = c;
      }

    }

  }

  matrix.fillScreen(0);

  matrix.setCursor(x,y);
  matrix.print(text);

  FastLED.show();

  x--;

  int textWidth = strlen(text)*6;

  if(x < -textWidth){
    x = matrix.width();
  }

  delay(scrollSpeed);
}